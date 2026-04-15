import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { getDatabase } from '@/src/db/client';
import { ensureDatabase } from '@/src/db/setup';
import { ideas, reactions } from '@/src/db/schema';
import {
  createViewerReactionState,
} from '@/src/lib/idea-serializers';
import type { ReactionMutation, ReactionType, ViewerReactionState } from '@/src/lib/types';

export async function getViewerReactionMap(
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
    const current = reactionMap.get(row.ideaId) ?? createViewerReactionState();
    current[row.type] = true;
    reactionMap.set(row.ideaId, current);
  }

  return reactionMap;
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

      await tx.delete(reactions).where(eq(reactions.id, existing.id));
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
