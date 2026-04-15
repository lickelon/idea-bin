import { and, eq, isNull, sql } from 'drizzle-orm';
import type { z } from 'zod';
import { getDatabase } from '@/src/db/client';
import { ensureDatabase } from '@/src/db/setup';
import { comments, ideas } from '@/src/db/schema';
import { IDEA_EDIT_WINDOW_MS } from '@/src/lib/idea-constants';
import { getIdeaDetail, findIdeaRow } from '@/src/lib/idea-queries';
import {
  createViewerReactionState,
  serializeComment,
  serializeIdea,
} from '@/src/lib/idea-serializers';
import { commentPayloadSchema, ideaPayloadSchema } from '@/src/lib/validation';
import type { CommentMutation } from '@/src/lib/types';

type IdeaInput = z.infer<typeof ideaPayloadSchema>;
type CommentInput = z.infer<typeof commentPayloadSchema>;

export async function createIdea(input: IdeaInput, ownerHash: string) {
  await ensureDatabase();

  const db = getDatabase();
  const [created] = await db
    .insert(ideas)
    .values({
      title: input.title,
      summary: input.summary,
      details: input.details,
      discardReason: input.discardReason,
      displayName: null,
      isAnonymous: true,
      ownerTokenHash: ownerHash,
      editableUntil: new Date(Date.now() + IDEA_EDIT_WINDOW_MS),
    })
    .returning();

  return serializeIdea(created, ownerHash, createViewerReactionState());
}

export async function updateIdea(
  id: string,
  input: IdeaInput,
  ownerHash: string,
) {
  await ensureDatabase();

  const row = await findIdeaRow(id);

  if (!row || row.hiddenAt) {
    return { status: 'not_found' as const };
  }

  if (row.ownerTokenHash !== ownerHash) {
    return { status: 'forbidden' as const };
  }

  if (row.editableUntil.getTime() <= Date.now()) {
    return { status: 'locked' as const };
  }

  const db = getDatabase();
  await db
    .update(ideas)
    .set({
      title: input.title,
      summary: input.summary,
      details: input.details,
      discardReason: input.discardReason,
      displayName: null,
      isAnonymous: true,
      updatedAt: new Date(),
    })
    .where(eq(ideas.id, id));

  const detail = await getIdeaDetail(id, ownerHash);

  if (!detail) {
    return { status: 'not_found' as const };
  }

  return { status: 'ok' as const, idea: detail };
}

export async function deleteIdea(id: string, ownerHash: string) {
  await ensureDatabase();

  const row = await findIdeaRow(id);

  if (!row || row.hiddenAt) {
    return { status: 'not_found' as const };
  }

  if (row.ownerTokenHash !== ownerHash) {
    return { status: 'forbidden' as const };
  }

  if (row.editableUntil.getTime() <= Date.now()) {
    return { status: 'locked' as const };
  }

  const db = getDatabase();
  await db.delete(ideas).where(eq(ideas.id, id));

  return { status: 'deleted' as const };
}

export async function createComment(ideaId: string, input: CommentInput) {
  await ensureDatabase();

  const db = getDatabase();

  return db.transaction(async (tx) => {
    const [idea] = await tx
      .select({ id: ideas.id })
      .from(ideas)
      .where(and(eq(ideas.id, ideaId), isNull(ideas.hiddenAt)))
      .limit(1);

    if (!idea) {
      return { status: 'not_found' as const };
    }

    const [created] = await tx
      .insert(comments)
      .values({
        ideaId,
        body: input.body,
        displayName: null,
        isAnonymous: true,
      })
      .returning();

    await tx
      .update(ideas)
      .set({
        commentCount: sql<number>`${ideas.commentCount} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(ideas.id, ideaId));

    const [updatedIdea] = await tx
      .select({ commentCount: ideas.commentCount })
      .from(ideas)
      .where(eq(ideas.id, ideaId))
      .limit(1);

    return {
      status: 'ok' as const,
      mutation: {
        comment: serializeComment(created),
        commentCount: updatedIdea?.commentCount ?? 1,
      } satisfies CommentMutation,
    };
  });
}
