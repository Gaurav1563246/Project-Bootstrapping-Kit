import { Controller, Post, Body, Get, Param, Res, NotFoundException } from '@nestjs/common';
import { ProjectsService } from './projects.service.js';
import type { Response } from 'express';
import { ZipArchive } from 'archiver';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  async createProject(@Body() body: { name: string; inputs: any[] }) {
    return this.projectsService.createProject(body.name, body.inputs);
  }

  @Get(':id')
  async getProject(@Param('id') id: string) {
    return this.projectsService.getProject(Number(id));
  }

  @Get(':id/download')
  async downloadProject(@Param('id') id: string, @Res() res: Response) {
    const project = await this.projectsService.getProject(Number(id));
    
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    
    if (project.status !== 'completed' || !project.generatedFiles) {
      res.status(425).send('Project generation is not complete yet');
      return;
    }

    try {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="project-${project.id}.zip"`);

      const archive = new ZipArchive({ store: true });

      archive.pipe(res);

      const files = project.generatedFiles as Record<string, string>;
      for (const [filename, content] of Object.entries(files)) {
        if (typeof content === 'string') {
          archive.append(content, { name: `${project.name}/${filename}` });
        }
      }

      await archive.finalize();
    } catch (e) {
      console.error('Download error:', e);
      if (!res.headersSent) {
        res.status(500).send(e.message || 'Error creating zip');
      }
    }
  }
}
