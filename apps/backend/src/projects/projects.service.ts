import { Injectable, Inject } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { DB_CONNECTION } from '../db/db.provider.js';
import * as schema from '../db/schema.js';

@Injectable()
export class ProjectsService {
  constructor(
    @Inject(DB_CONNECTION) private readonly db: NodePgDatabase<typeof schema>,
    @InjectQueue('projects-queue') private readonly projectsQueue: Queue,
  ) {}

  async createProject(name: string, inputs: any[]) {
    // Insert into db
    const [project] = await this.db
      .insert(schema.projects)
      .values({
        name,
        inputs,
        status: 'pending',
      })
      .returning();

    // Add to queue
    await this.projectsQueue.add('scan-project', { projectId: project.id });

    return project;
  }

  async getProject(id: number) {
    const [project] = await this.db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, id));
    return project;
  }
}
