import { comments, ideas } from '@/src/db/schema';
import { ANONYMOUS_AUTHOR_LABEL } from '@/src/lib/idea-constants';
import type {
  CommentItem,
  IdeaListItem,
  ViewerReactionState,
} from '@/src/lib/types';

export type IdeaRow = typeof ideas.$inferSelect;
export type CommentRow = typeof comments.$inferSelect;

export function createViewerReactionState(): ViewerReactionState {
  return { like: false, pickup: false };
}

export function serializeIdea(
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
    authorLabel: ANONYMOUS_AUTHOR_LABEL,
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

export function serializeComment(row: CommentRow): CommentItem {
  return {
    id: row.id,
    body: row.body,
    authorLabel: ANONYMOUS_AUTHOR_LABEL,
    createdAt: row.createdAt.toISOString(),
  };
}
