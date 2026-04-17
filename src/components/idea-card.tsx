'use client';

import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import IdeaMetrics from '@/src/components/idea-metrics';
import useIdeaReaction from '@/src/hooks/use-idea-reaction';
import type { IdeaListItem, ReactionMutation } from '@/src/lib/ideas/types';
import { formatKoreanDateTime } from '@/src/lib/web/date-format';

type IdeaCardProps = {
  idea: IdeaListItem;
  index: number;
  total: number;
  onReaction: (mutation: ReactionMutation) => void;
  onToast: (message: string) => void;
};

function getIdeaPreview(idea: IdeaListItem) {
  return idea.summary ?? idea.details ?? null;
}

export default function IdeaCard({
  idea,
  index,
  total,
  onReaction,
  onToast,
}: IdeaCardProps) {
  const [message, setMessage] = useState<string | null>(null);
  const { pendingType, handleReaction } = useIdeaReaction({
    ideaId: idea.id,
    onMutation: onReaction,
    onError: setMessage,
    onToast,
  });
  const preview = getIdeaPreview(idea);
  const displayNumber = total - index;

  return (
    <article className="idea-card idea-row-card">
      <div className="idea-row-main">
        <div className="idea-row-meta">
          <span className="idea-row-index">#{String(displayNumber).padStart(2, '0')}</span>
          <span>{idea.authorLabel}</span>
          <span>{formatKoreanDateTime(idea.createdAt)}</span>
        </div>
        <Link className="idea-row-link" href={`/ideas/${idea.id}`}>
          <h3>{idea.title}</h3>
          <ArrowUpRight aria-hidden="true" className="idea-row-link-icon" size={16} />
        </Link>
        {preview ? (
          <p className="idea-row-preview clamp">{preview}</p>
        ) : (
          <p className="idea-row-subtle">한 줄 소개가 없습니다.</p>
        )}
      </div>
      <div className="idea-row-side">
        <IdeaMetrics
          className="idea-row-stats"
          idea={idea}
          onReaction={handleReaction}
          pendingType={pendingType}
          variant="list"
        />
      </div>
      {message ? <p className="status-text idea-row-message">{message}</p> : null}
    </article>
  );
}
