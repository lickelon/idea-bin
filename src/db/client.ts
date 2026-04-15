import { drizzle } from 'drizzle-orm/node-postgres';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '@/src/db/schema';

declare global {
  var __ideaBinPool: Pool | undefined;
  var __ideaBinDb: NodePgDatabase<typeof schema> | undefined;
}

export function getDatabase() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL이 없습니다. .env.local 설정을 확인해 주세요.');
  }

  if (!globalThis.__ideaBinPool) {
    globalThis.__ideaBinPool = new Pool({ connectionString });
  }

  if (!globalThis.__ideaBinDb) {
    globalThis.__ideaBinDb = drizzle(globalThis.__ideaBinPool, { schema });
  }

  return globalThis.__ideaBinDb;
}

