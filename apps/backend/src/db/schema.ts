import { pgTable, serial, varchar, text, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  status: varchar('status', { length: 50 }).default('pending').notNull(),
  inputs: jsonb('inputs').notNull(), // array of links/documents
  zipUrl: text('zip_url'),
  generatedFiles: jsonb('generated_files'),  // { "README.md": "...", "PRD.md": "..." }
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
