export type ReactionType = 'like' | 'pickup';

export type ViewerReactionState = {
  like: boolean;
  pickup: boolean;
};

export type IdeaMetrics = {
  likeCount: number;
  pickupCount: number;
  commentCount: number;
  viewCount: number;
  viewerReaction: ViewerReactionState;
};

export type IdeaFeedItem = IdeaMetrics & {
  id: string;
  title: string;
  previewText: string | null;
  createdAt: string;
};

export type CommentItem = {
  id: string;
  body: string;
  createdAt: string;
};

export type IdeaDetail = IdeaMetrics & {
  id: string;
  title: string;
  summary: string | null;
  details: string | null;
  discardReason: string | null;
  createdAt: string;
  editableUntil: string;
  isOwner: boolean;
  comments: CommentItem[];
};

export type CreatedIdea = {
  id: string;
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
