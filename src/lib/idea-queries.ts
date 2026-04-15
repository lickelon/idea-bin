import { and, asc, desc, eq, ilike, isNull, or, sql } from 'drizzle-orm';
import { getDatabase } from '@/src/db/client';
import { ensureDatabase } from '@/src/db/setup';
import { comments, ideas } from '@/src/db/schema';
import { getViewerReactionMap } from '@/src/lib/idea-reactions';
import {
  createViewerReactionState,
  serializeComment,
  serializeIdea,
} from '@/src/lib/idea-serializers';
import type { IdeaDetail } from '@/src/lib/types';

export async function findIdeaRow(id: string) {
  const db = getDatabase();
  const [row] = await db.select().from(ideas).where(eq(ideas.id, id)).limit(1);

  return row ?? null;
}

export async function getIdeaMetadata(id: string) {
  await ensureDatabase();

  const db = getDatabase();
  const [row] = await db
    .select({
      title: ideas.title,
      summary: ideas.summary,
      details: ideas.details,
      discardReason: ideas.discardReason,
    })
    .from(ideas)
    .where(and(eq(ideas.id, id), isNull(ideas.hiddenAt)))
    .limit(1);

  return row ?? null;
}

export async function listIdeas(query: string, viewerHash: string | null) {
  await ensureDatabase();

  const db = getDatabase();
  const normalizedQuery = query.trim();
  const filters = [isNull(ideas.hiddenAt)];

  if (normalizedQuery) {
    const pattern = `%${normalizedQuery}%`;

    filters.push(
      or(
        ilike(ideas.title, pattern),
        ilike(ideas.summary, pattern),
        ilike(ideas.details, pattern),
        ilike(ideas.discardReason, pattern),
      )!,
    );
  }

  const rows = await db
    .select()
    .from(ideas)
    .where(and(...filters))
    .orderBy(desc(ideas.createdAt))
    .limit(60);

  const viewerReactions = await getViewerReactionMap(
    rows.map((row) => row.id),
    viewerHash,
  );

  return rows.map((row) =>
    serializeIdea(
      row,
      viewerHash,
      viewerReactions.get(row.id) ?? createViewerReactionState(),
    ),
  );
}

export async function getIdeaDetail(id: string, viewerHash: string | null) {
  await ensureDatabase();

  const db = getDatabase();
  const [row] = await db
    .select()
    .from(ideas)
    .where(and(eq(ideas.id, id), isNull(ideas.hiddenAt)))
    .limit(1);

  if (!row) {
    return null;
  }

  const viewerReactions = await getViewerReactionMap([row.id], viewerHash);
  const commentRows = await db
    .select()
    .from(comments)
    .where(and(eq(comments.ideaId, id), isNull(comments.hiddenAt)))
    .orderBy(asc(comments.createdAt));

  return {
    ...serializeIdea(
      row,
      viewerHash,
      viewerReactions.get(row.id) ?? createViewerReactionState(),
    ),
    comments: commentRows.map(serializeComment),
  } satisfies IdeaDetail;
}

export async function incrementIdeaView(id: string) {
  await ensureDatabase();

  const db = getDatabase();
  const [updated] = await db
    .update(ideas)
    .set({
      viewCount: sql<number>`${ideas.viewCount} + 1`,
    })
    .where(and(eq(ideas.id, id), isNull(ideas.hiddenAt)))
    .returning({ viewCount: ideas.viewCount });

  if (!updated) {
    return { status: 'not_found' as const };
  }

  return {
    status: 'ok' as const,
    viewCount: updated.viewCount,
  };
}
