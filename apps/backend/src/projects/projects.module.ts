import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';
import { DbModule } from '../db/db.module.js';
import { ProjectsProcessor } from './projects.processor.js';

import { MinioModule } from '../minio/minio.module.js';

@Module({
  imports: [
    DbModule,
    MinioModule,
    BullModule.registerQueue({
      name: 'projects-queue',
    }),
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService, ProjectsProcessor],
})
export class ProjectsModule {}
