import { comments, ideas } from '@/src/db/schema';
import type {
  CommentItem,
  IdeaDetail,
  IdeaFeedItem,
  ViewerReactionState,
} from '@/src/lib/ideas/types';

export type IdeaRow = typeof ideas.$inferSelect;
export type CommentRow = typeof comments.$inferSelect;

export function createViewerReactionState(): ViewerReactionState {
  return { like: false, pickup: false };
}

function serializeIdeaMetrics(
  row: Pick<IdeaRow, 'likeCount' | 'pickupCount' | 'commentCount' | 'viewCount'>,
  viewerReaction: ViewerReactionState,
) {
  return {
    likeCount: row.likeCount,
    pickupCount: row.pickupCount,
    commentCount: row.commentCount,
    viewCount: row.viewCount,
    viewerReaction,
  };
}

export function serializeIdeaFeedItem(
  row: IdeaRow,
  viewerReaction: ViewerReactionState,
): IdeaFeedItem {
  return {
    id: row.id,
    title: row.title,
    previewText: row.summary ?? row.details,
    createdAt: row.createdAt.toISOString(),
    ...serializeIdeaMetrics(row, viewerReaction),
  };
}

export function serializeIdeaDetail(
  row: IdeaRow,
  viewerHash: string | null,
  viewerReaction: ViewerReactionState,
): IdeaDetail {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    details: row.details,
    discardReason: row.discardReason,
    createdAt: row.createdAt.toISOString(),
    editableUntil: row.editableUntil.toISOString(),
    isOwner: Boolean(viewerHash && viewerHash === row.ownerTokenHash),
    comments: [],
    ...serializeIdeaMetrics(row, viewerReaction),
  };
}

export function serializeComment(row: CommentRow): CommentItem {
  return {
    id: row.id,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
  };
}
