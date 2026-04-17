'use client';

import { Eye, Heart, Inbox, MessageCircle } from 'lucide-react';
import MetricChip from '@/src/components/metric-chip';
import type { IdeaListItem, ReactionType } from '@/src/lib/ideas/types';

type IdeaMetricsProps = {
  className: string;
  idea: Pick<
    IdeaListItem,
    'viewCount' | 'commentCount' | 'likeCount' | 'pickupCount' | 'viewerReaction'
  >;
  onReaction: (type: ReactionType) => void;
  pendingType: ReactionType | null;
  variant: 'detail' | 'list';
};

export default function IdeaMetrics({
  className,
  idea,
  onReaction,
  pendingType,
  variant,
}: IdeaMetricsProps) {
  return (
    <div className={className}>
      <MetricChip
        ariaLabel={`조회수 ${idea.viewCount}회`}
        icon={Eye}
        tooltip="조회수"
        value={idea.viewCount}
        variant={variant}
      />
      <MetricChip
        ariaLabel={`댓글 ${idea.commentCount}개`}
        icon={MessageCircle}
        tooltip="댓글"
        value={idea.commentCount}
        variant={variant}
      />
      <MetricChip
        active={idea.viewerReaction.like}
        ariaLabel={idea.viewerReaction.like ? '좋아요 취소' : '좋아요'}
        disabled={pendingType !== null}
        fillWhenActive
        icon={Heart}
        onClick={() => void onReaction('like')}
        pressed={idea.viewerReaction.like}
        tooltip="좋아요"
        value={idea.likeCount}
        variant={variant}
      />
      <MetricChip
        active={idea.viewerReaction.pickup}
        ariaLabel={idea.viewerReaction.pickup ? '주워가기 다시 복사' : '주워가기'}
        disabled={pendingType !== null}
        icon={Inbox}
        onClick={() => void onReaction('pickup')}
        pressed={idea.viewerReaction.pickup}
        tooltip="주워가기"
        value={idea.pickupCount}
        variant={variant}
      />
    </div>
  );
}
