import { Pool } from 'pg';
import fs from 'node:fs';
import path from 'node:path';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing. Copy .env.example to .env and configure it.');
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function initializeDatabase() {
  const schemaPath = path.resolve(process.cwd(), '../database/schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(schema);
  await pool.query('SELECT 1');
}
