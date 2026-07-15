import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Inject } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { DB_CONNECTION } from '../db/db.provider.js';
import * as schema from '../db/schema.js';
import { MinioService } from '../minio/minio.service.js';
import axios from 'axios';
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';
import { Ollama } from 'ollama';
import archiver from 'archiver';

@Processor('projects-queue')
export class ProjectsProcessor extends WorkerHost {
  private ollama: Ollama;

  constructor(
    @Inject(DB_CONNECTION) private readonly db: NodePgDatabase<typeof schema>,
    private readonly minioService: MinioService,
  ) {
    super();
    this.ollama = new Ollama({ host: 'http://localhost:11434' });
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { projectId } = job.data;
    const t0 = Date.now();

    // --- STAGE 1: SCRAPING ---
    console.log(`[${projectId}] STAGE 1: Scraping...`);
    await this.db
      .update(schema.projects)
      .set({ status: 'scraping' })
      .where(eq(schema.projects.id, projectId));

    const projectArray = await this.db.select().from(schema.projects).where(eq(schema.projects.id, projectId));
    const project = projectArray[0];
    if (!project) throw new Error('Project not found');

    const inputs: Array<{ type: string, url: string }> = project.inputs as any;
    let extractedContext = '';

    // Scrape all URLs in parallel
    const scrapePromises = inputs
      .filter(input => input.url)
      .map(async (input) => {
        try {
          console.log(`[${projectId}]   Scraping ${input.url}...`);
          const { data: html } = await axios.get(input.url, { timeout: 10000 });
          const dom = new JSDOM(html, { url: input.url });
          const reader = new Readability(dom.window.document);
          const article = reader.parse();
          if (article) {
            return `\n\n--- Source: ${input.url} ---\n${article.textContent}\n`;
          }
          return '';
        } catch (err) {
          console.error(`[${projectId}]   Failed to scrape ${input.url}:`, err.message);
          return `\n\n--- Source: ${input.url} ---\nFailed to retrieve content.\n`;
        }
      });

    const results = await Promise.all(scrapePromises);
    extractedContext = results.join('');
    console.log(`[${projectId}] STAGE 1 done in ${Date.now() - t0}ms. Context length: ${extractedContext.length} chars`);

    // --- STAGE 2: GENERATING ---
    const t1 = Date.now();
    console.log(`[${projectId}] STAGE 2: Generating with LLM...`);
    await this.db
      .update(schema.projects)
      .set({ status: 'generating' })
      .where(eq(schema.projects.id, projectId));

    // Truncate context to avoid overwhelming the LLM with too much text
    const maxContextLen = 4000;
    const trimmedContext = extractedContext.length > maxContextLen
      ? extractedContext.slice(0, maxContextLen) + '\n\n[... context truncated ...]'
      : extractedContext;

    const prompt = `You are an expert software architect and product owner.
Based on the following extracted context, generate the foundational documentation for this project.
Return ONLY a valid JSON object where the keys are the filenames (including folders like "FEATURES/TASKS.md") and the values are the markdown contents of those files.
Keep each file highly structured, in-depth, and comprehensive. DO NOT use HTML tags like <br> or <br/> for line breaks; use standard Markdown formatting (newlines, bullet points, etc.).

Generate ALL these files in detail:
1. "README.md": Overview of the project, setup, and initial steps.
2. "PRODUCT.md": High-level product description and value proposition.
3. "PRD.md": Product Requirements Document. Must include: Vision, Problem Statement, Goals, Non-goals, User Personas, Core Features, and Success Metrics.
4. "ARCHITECTURE.md": Tech stack, database schema, component design, and API structure.
5. "FEATURES/TASKS.md": Granular tasks for implementation.
6. "FEATURES/RISKS.md": Technical and product risks.
7. "USER_FLOWS.md": Core user journeys and flows.
8. "API.md": Detailed API endpoints and specifications.
9. "DATABASE.md": Database schemas and relationships.
10. "DESIGN_SYSTEM.md": UI/UX guidelines and design tokens.
11. "AGENTS.md": File prompting AI code editors. Need to have following sections Project overview, Development setup, Development setup, Coding conventions, Testing expectations, Workflow, How an AI should approach changes, preferred tools, things to avoid, Common tasks, Constraints

Other files that can be present are
1. "DECISIONS.md": Key architectural and product decisions.
2. "ROADMAP.md": Project roadmap and milestones.

Context:
${trimmedContext}
`;

    let generatedJsonStr = '{}';
    try {
      const response = await this.ollama.generate({
        model: 'qwen2.5:1.5b',
        prompt: prompt,
        format: {
          type: "object",
          properties: {
            "README.md": { type: "string" },
            "PRODUCT.md": { type: "string" },
            "PRD.md": { type: "string" },
            "ARCHITECTURE.md": { type: "string" },
            "FEATURES/TASKS.md": { type: "string" },
            "FEATURES/RISKS.md": { type: "string" },
            "USER_FLOWS.md": { type: "string" },
            "API.md": { type: "string" },
            "DATABASE.md": { type: "string" },
            "DESIGN_SYSTEM.md": { type: "string" },
            "AGENTS.md": { type: "string" }
          },
          required: [
            "README.md", "PRODUCT.md", "PRD.md", "ARCHITECTURE.md", 
            "FEATURES/TASKS.md", "FEATURES/RISKS.md", "USER_FLOWS.md", 
            "API.md", "DATABASE.md", "DESIGN_SYSTEM.md", "AGENTS.md"
          ]
        },
        stream: false,
        options: {
          num_predict: 4096,
          num_ctx: 4096,
        }
      });
      generatedJsonStr = response.response;
    } catch (err) {
      console.error(`[${projectId}] Ollama generation failed:`, err.message || err);
      generatedJsonStr = JSON.stringify({
        "README.md": "# Generated Project\n\nOllama was unreachable. Please ensure Ollama is running.",
        "ERROR.md": "Ensure Ollama is running at http://localhost:11434 and llama3.1 is pulled."
      });
    }
    console.log(`[${projectId}] STAGE 2 done in ${Date.now() - t1}ms`);

    // --- STAGE 3: SAVING TO DB ---
    let files: Record<string, string> = {};
    try {
      files = JSON.parse(generatedJsonStr);
      // Remove any HTML line breaks that the LLM might have generated
      for (const key in files) {
        if (typeof files[key] === 'string') {
          files[key] = files[key].replace(/<br\s*\/?>/gi, '\n');
        }
      }
    } catch (e) {
      console.error(`[${projectId}] Failed to parse LLM JSON:`, e);
      files = { "output.md": generatedJsonStr };
    }

    // --- DONE ---
    await this.db
      .update(schema.projects)
      .set({
        status: 'completed',
        generatedFiles: files,
      })
      .where(eq(schema.projects.id, projectId));

    console.log(`[${projectId}] TOTAL pipeline time: ${Date.now() - t0}ms`);
  }
}
