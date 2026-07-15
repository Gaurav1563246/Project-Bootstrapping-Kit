import { Module } from '@nestjs/common';
import { dbProvider } from './db.provider.js';

@Module({
  providers: [dbProvider],
  exports: [dbProvider],
})
export class DbModule {}
