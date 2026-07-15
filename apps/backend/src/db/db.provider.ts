import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

export const DB_CONNECTION = 'DB_CONNECTION';

export const dbProvider = {
  provide: DB_CONNECTION,
  useFactory: () => {
    const pool = new Pool({
      connectionString: 'postgres://user:password@localhost:5432/bootstrap_db',
    });
    return drizzle(pool, { schema });
  },
};
