export type ReactionType = 'like' | 'pickup';

export type ViewerReactionState = {
  like: boolean;
  pickup: boolean;
};

export type IdeaListItem = {
  id: string;
  title: string;
  summary: string | null;
  details: string | null;
  discardReason: string | null;
  authorLabel: string;
  createdAt: string;
  updatedAt: string;
  editableUntil: string;
  canEdit: boolean;
  isOwner: boolean;
  likeCount: number;
  pickupCount: number;
  commentCount: number;
  viewCount: number;
  viewerReaction: ViewerReactionState;
};

export type CommentItem = {
  id: string;
  authorLabel: string;
  body: string;
  createdAt: string;
};

export type IdeaDetail = IdeaListItem & {
  comments: CommentItem[];
};

export type ReactionMutation = {
  ideaId: string;
  type: ReactionType;
  active: boolean;
  likeCount: number;
  pickupCount: number;
};

export type CommentMutation = {
  comment: CommentItem;
  commentCount: number;
};

export type ApiResponse<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      message: string;
    };
