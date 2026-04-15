import {
  and,
  asc,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  or,
  sql,
} from 'drizzle-orm';
import type { z } from 'zod';
import { getDatabase } from '@/src/db/client';
import { comments, ideas, reactions } from '@/src/db/schema';
import { ensureDatabase } from '@/src/db/setup';
import type {
  CommentItem,
  CommentMutation,
  IdeaDetail,
  IdeaListItem,
  ReactionMutation,
  ReactionType,
  ViewerReactionState,
} from '@/src/lib/types';
import { commentPayloadSchema, ideaPayloadSchema } from '@/src/lib/validation';

type IdeaInput = z.infer<typeof ideaPayloadSchema>;
type CommentInput = z.infer<typeof commentPayloadSchema>;
type IdeaRow = typeof ideas.$inferSelect;
type CommentRow = typeof comments.$inferSelect;

function getAuthorLabel() {
  return '익명';
}

function getViewerReactionState(): ViewerReactionState {
  return { like: false, pickup: false };
}

function serializeIdea(
  row: IdeaRow,
  viewerHash: string | null,
  viewerReaction: ViewerReactionState,
): IdeaListItem {
  const isOwner = Boolean(viewerHash && viewerHash === row.ownerTokenHash);
  const canEdit = isOwner && row.editableUntil.getTime() > Date.now();

  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    details: row.details,
    discardReason: row.discardReason,
    authorLabel: getAuthorLabel(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    editableUntil: row.editableUntil.toISOString(),
    canEdit,
    isOwner,
    likeCount: row.likeCount,
    pickupCount: row.pickupCount,
    commentCount: row.commentCount,
    viewCount: row.viewCount,
    viewerReaction,
  };
}

function serializeComment(row: CommentRow): CommentItem {
  return {
    id: row.id,
    body: row.body,
    authorLabel: getAuthorLabel(),
    createdAt: row.createdAt.toISOString(),
  };
}

async function getViewerReactionMap(
  ideaIds: string[],
  viewerHash: string | null,
) {
  const reactionMap = new Map<string, ViewerReactionState>();

  if (!viewerHash || ideaIds.length === 0) {
    return reactionMap;
  }

  const db = getDatabase();
  const rows = await db
    .select({
      ideaId: reactions.ideaId,
      type: reactions.type,
    })
    .from(reactions)
    .where(
      and(
        eq(reactions.clientTokenHash, viewerHash),
        inArray(reactions.ideaId, ideaIds),
      ),
    );

  for (const row of rows) {
    const current = reactionMap.get(row.ideaId) ?? getViewerReactionState();
    current[row.type] = true;
    reactionMap.set(row.ideaId, current);
  }

  return reactionMap;
}

async function findIdeaRow(id: string) {
  const db = getDatabase();
  const [row] = await db
    .select()
    .from(ideas)
    .where(eq(ideas.id, id))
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
      viewerReactions.get(row.id) ?? getViewerReactionState(),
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
      viewerReactions.get(row.id) ?? getViewerReactionState(),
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
      editableUntil: new Date(Date.now() + 15 * 60 * 1000),
    })
    .returning();

  return serializeIdea(created, ownerHash, getViewerReactionState());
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

export async function toggleReaction(
  ideaId: string,
  type: ReactionType,
  viewerHash: string,
) {
  await ensureDatabase();

  const db = getDatabase();

  return db.transaction(async (tx) => {
    const [idea] = await tx
      .select({
        id: ideas.id,
        likeCount: ideas.likeCount,
        pickupCount: ideas.pickupCount,
      })
      .from(ideas)
      .where(and(eq(ideas.id, ideaId), isNull(ideas.hiddenAt)))
      .limit(1);

    if (!idea) {
      return { status: 'not_found' as const };
    }

    const [existing] = await tx
      .select({ id: reactions.id })
      .from(reactions)
      .where(
        and(
          eq(reactions.ideaId, ideaId),
          eq(reactions.clientTokenHash, viewerHash),
          eq(reactions.type, type),
        ),
      )
      .limit(1);

    if (existing) {
      if (type === 'pickup') {
        return {
          status: 'ok' as const,
          mutation: {
            ideaId,
            type,
            active: true,
            likeCount: idea.likeCount,
            pickupCount: idea.pickupCount,
          } satisfies ReactionMutation,
        };
      }

      await tx
        .delete(reactions)
        .where(eq(reactions.id, existing.id));

      await tx
        .update(ideas)
        .set({
          likeCount: sql<number>`GREATEST(${ideas.likeCount} - 1, 0)`,
          updatedAt: new Date(),
        })
        .where(eq(ideas.id, ideaId));
    } else {
      await tx.insert(reactions).values({
        ideaId,
        clientTokenHash: viewerHash,
        type,
      });

      if (type === 'like') {
        await tx
          .update(ideas)
          .set({
            likeCount: sql<number>`${ideas.likeCount} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(ideas.id, ideaId));
      } else {
        await tx
          .update(ideas)
          .set({
            pickupCount: sql<number>`${ideas.pickupCount} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(ideas.id, ideaId));
      }
    }

    const [updated] = await tx
      .select({
        likeCount: ideas.likeCount,
        pickupCount: ideas.pickupCount,
      })
      .from(ideas)
      .where(eq(ideas.id, ideaId))
      .limit(1);

    return {
      status: 'ok' as const,
      mutation: {
        ideaId,
        type,
        active: !existing,
        likeCount: updated?.likeCount ?? idea.likeCount,
        pickupCount: updated?.pickupCount ?? idea.pickupCount,
      } satisfies ReactionMutation,
    };
  });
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
