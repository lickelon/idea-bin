'use client';

import BackLink from '@/src/components/back-link';
import IdeaMetrics from '@/src/components/idea-metrics';
import { ANONYMOUS_AUTHOR_LABEL } from '@/src/lib/ideas/constants';
import type { IdeaDetail, ReactionType } from '@/src/lib/ideas/types';
import { formatKoreanDateTime } from '@/src/lib/web/date-format';

type IdeaDetailHeaderProps = {
  canManage: boolean;
  editMode: boolean;
  idea: IdeaDetail;
  onDelete: () => void;
  onReaction: (type: ReactionType) => void;
  onToggleEdit: () => void;
  pendingType: ReactionType | null;
};

export default function IdeaDetailHeader({
  canManage,
  editMode,
  idea,
  onDelete,
  onReaction,
  onToggleEdit,
  pendingType,
}: IdeaDetailHeaderProps) {
  return (
    <>
      <div className="detail-topbar">
        <BackLink />
        <div className="detail-top-meta">
          <span>{ANONYMOUS_AUTHOR_LABEL}</span>
          <span>{formatKoreanDateTime(idea.createdAt)}</span>
        </div>
      </div>

      <div className="detail-head">
        <IdeaMetrics
          className="detail-kicker"
          idea={idea}
          onReaction={onReaction}
          pendingType={pendingType}
          variant="detail"
        />
        <div className="detail-title-row">
          <h1>{idea.title}</h1>
          {canManage ? (
            <div className="detail-title-actions">
              <button
                className="secondary-button"
                onClick={onToggleEdit}
                type="button"
              >
                {editMode ? '닫기' : '수정'}
              </button>
              <button className="danger-button" onClick={onDelete} type="button">
                삭제
              </button>
            </div>
          ) : null}
        </div>
        {canManage ? (
          <p className="detail-owner-meta">
            {`${formatKoreanDateTime(idea.editableUntil)}까지 수정 가능`}
          </p>
        ) : null}
        {idea.summary ? <p className="detail-summary">{idea.summary}</p> : null}
      </div>
    </>
  );
}
