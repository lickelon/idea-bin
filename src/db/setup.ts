import { sql } from 'drizzle-orm';
import { getDatabase } from '@/src/db/client';

let setupPromise: Promise<void> | null = null;

const bootstrapStatements = [
  sql.raw(`
    DO $$
    BEGIN
      CREATE TYPE reaction_type AS ENUM ('like', 'pickup');
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END $$;
  `),
  sql.raw(`
    CREATE TABLE IF NOT EXISTS ideas (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      title text NOT NULL,
      summary text,
      details text,
      discard_reason text,
      display_name text,
      is_anonymous boolean NOT NULL DEFAULT true,
      like_count integer NOT NULL DEFAULT 0,
      pickup_count integer NOT NULL DEFAULT 0,
      comment_count integer NOT NULL DEFAULT 0,
      view_count integer NOT NULL DEFAULT 0,
      report_count integer NOT NULL DEFAULT 0,
      owner_token_hash text NOT NULL,
      editable_until timestamptz NOT NULL,
      hidden_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `),
  sql.raw(`
    CREATE TABLE IF NOT EXISTS reactions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      idea_id uuid NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
      client_token_hash text NOT NULL,
      type reaction_type NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT reactions_idea_client_type_unique UNIQUE (idea_id, client_token_hash, type)
    );
  `),
  sql.raw(`
    CREATE TABLE IF NOT EXISTS comments (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      idea_id uuid NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
      body text NOT NULL,
      display_name text,
      is_anonymous boolean NOT NULL DEFAULT true,
      hidden_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `),
  sql.raw(`
    CREATE TABLE IF NOT EXISTS reports (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      idea_id uuid NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
      reason text NOT NULL,
      client_token_hash text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT reports_idea_client_unique UNIQUE (idea_id, client_token_hash)
    );
  `),
  sql.raw(`
    ALTER TABLE ideas
    ALTER COLUMN summary DROP NOT NULL,
    ALTER COLUMN details DROP NOT NULL,
    ALTER COLUMN discard_reason DROP NOT NULL;
  `),
  sql.raw(`
    ALTER TABLE ideas
    ADD COLUMN IF NOT EXISTS view_count integer NOT NULL DEFAULT 0;
  `),
  sql.raw(`
    CREATE INDEX IF NOT EXISTS ideas_created_at_idx ON ideas (created_at DESC);
  `),
  sql.raw(`
    CREATE INDEX IF NOT EXISTS ideas_hidden_at_idx ON ideas (hidden_at);
  `),
  sql.raw(`
    CREATE INDEX IF NOT EXISTS reactions_client_idx ON reactions (client_token_hash);
  `),
  sql.raw(`
    CREATE INDEX IF NOT EXISTS comments_idea_created_at_idx ON comments (idea_id, created_at);
  `),
  sql.raw(`
    CREATE INDEX IF NOT EXISTS reports_idea_idx ON reports (idea_id);
  `),
];

export async function ensureDatabase() {
  if (!setupPromise) {
    setupPromise = (async () => {
      const db = getDatabase();

      await db.execute(sql.raw('CREATE EXTENSION IF NOT EXISTS pgcrypto;'));

      for (const statement of bootstrapStatements) {
        await db.execute(statement);
      }
    })();
  }

  await setupPromise;
}
