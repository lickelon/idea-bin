'use client';

import {
  ArrowUpRight,
  Eye,
  Heart,
  Inbox,
  MessageCircle,
  Plus,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import {
  startTransition,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import MetricChip from '@/src/components/metric-chip';
import ToastMessage from '@/src/components/toast-message';
import { copyIdeaLink } from '@/src/lib/client-share';
import { formatKoreanDateTime } from '@/src/lib/date-format';
import type {
  ApiResponse,
  IdeaListItem,
  ReactionMutation,
  ReactionType,
} from '@/src/lib/types';

type HomeClientProps = {
  initialIdeas: IdeaListItem[];
  initialError: string | null;
};

function getIdeaPreview(idea: IdeaListItem) {
  return idea.summary ?? idea.details ?? null;
}

const SEARCH_DEBOUNCE_MS = 250;

export default function HomeClient({
  initialIdeas,
  initialError,
}: HomeClientProps) {
  const [ideas, setIdeas] = useState(initialIdeas);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedMessage, setFeedMessage] = useState<string | null>(initialError);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const skipFirstFetch = useRef(true);

  const loadIdeas = useEffectEvent(async (term: string) => {
    setLoading(true);
    setFeedMessage(null);

    try {
      const response = await fetch(`/api/ideas?query=${encodeURIComponent(term)}`);
      const payload = (await response.json()) as ApiResponse<IdeaListItem[]>;

      if (!payload.ok) {
        setFeedMessage(payload.message);
        return;
      }

      startTransition(() => {
        setIdeas(payload.data);
      });
    } catch {
      setFeedMessage('피드를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  });

  useEffect(() => {
    if (skipFirstFetch.current) {
      skipFirstFetch.current = false;
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void loadIdeas(query.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [query]);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [toastMessage]);

  function applyReactionMutation(mutation: ReactionMutation) {
    setIdeas((current) =>
      current.map((idea) => {
        if (idea.id !== mutation.ideaId) {
          return idea;
        }

        return {
          ...idea,
          likeCount: mutation.likeCount,
          pickupCount: mutation.pickupCount,
          viewerReaction: {
            ...idea.viewerReaction,
            [mutation.type]: mutation.active,
          },
        };
      }),
    );
  }

  return (
    <main className="page-shell">
      <header className="app-header">
        <div className="app-brand">
          <strong>Idea Bin</strong>
          <small className="app-brand-copy">버려진 아이디어가 다시 태어나는 곳</small>
        </div>
      </header>

      {initialError ? (
        <section className="panel setup-panel">
          <h2>DB 연결 오류</h2>
          <p>{initialError}</p>
        </section>
      ) : null}

      <section className="panel feed-panel">
        <div className="panel-head panel-head-row">
          <h2>아이디어</h2>
          <div className="feed-head-actions">
            <Link className="discard-button" href="/ideas/new">
              <Plus aria-hidden="true" size={16} />
              <span>버리기</span>
            </Link>
          </div>
        </div>
        <div className="search-field">
          <input
            aria-label="검색"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="제목, 설명, 메모, 버리는 이유"
          />
          <Search aria-hidden="true" className="search-field-icon" size={18} />
        </div>
        {loading ? <p className="status-text">피드를 새로 불러오는 중입니다.</p> : null}
        {feedMessage ? <p className="status-text">{feedMessage}</p> : null}
        <div className="card-list">
          {ideas.length === 0 ? (
            <div className="empty-state">
              <strong>아이디어가 없습니다.</strong>
            </div>
          ) : (
            ideas.map((idea, index) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                index={index}
                total={ideas.length}
                onReaction={applyReactionMutation}
                onToast={setToastMessage}
              />
            ))
          )}
        </div>
      </section>
      <ToastMessage message={toastMessage} />
    </main>
  );
}

function IdeaCard({
  idea,
  index,
  total,
  onReaction,
  onToast,
}: {
  idea: IdeaListItem;
  index: number;
  total: number;
  onReaction: (mutation: ReactionMutation) => void;
  onToast: (message: string) => void;
}) {
  const [pendingType, setPendingType] = useState<ReactionType | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const preview = getIdeaPreview(idea);
  const displayNumber = total - index;

  async function handleReaction(type: ReactionType) {
    setPendingType(type);
    setMessage(null);

    try {
      const response = await fetch(`/api/ideas/${idea.id}/reactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type }),
      });
      const payload = (await response.json()) as ApiResponse<ReactionMutation>;

      if (!payload.ok) {
        setMessage(payload.message);
        return;
      }

      onReaction(payload.data);

      if (type === 'pickup') {
        try {
          await copyIdeaLink(idea.id);
          onToast('링크를 복사했습니다.');
        } catch {
          onToast('주워가기는 반영됐지만 링크를 복사하지 못했습니다.');
        }
      }
    } catch {
      setMessage('반응을 저장하지 못했습니다.');
    } finally {
      setPendingType(null);
    }
  }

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
        <div className="idea-row-stats">
          <MetricChip
            ariaLabel={`조회수 ${idea.viewCount}회`}
            icon={Eye}
            tooltip="조회수"
            value={idea.viewCount}
            variant="list"
          />
          <MetricChip
            ariaLabel={`댓글 ${idea.commentCount}개`}
            icon={MessageCircle}
            tooltip="댓글"
            value={idea.commentCount}
            variant="list"
          />
          <MetricChip
            active={idea.viewerReaction.like}
            ariaLabel={idea.viewerReaction.like ? '좋아요 취소' : '좋아요'}
            disabled={pendingType !== null}
            fillWhenActive
            icon={Heart}
            onClick={() => void handleReaction('like')}
            pressed={idea.viewerReaction.like}
            tooltip="좋아요"
            value={idea.likeCount}
            variant="list"
          />
          <MetricChip
            active={idea.viewerReaction.pickup}
            ariaLabel={
              idea.viewerReaction.pickup ? '주워가기 다시 복사' : '주워가기'
            }
            disabled={pendingType !== null}
            icon={Inbox}
            onClick={() => void handleReaction('pickup')}
            pressed={idea.viewerReaction.pickup}
            tooltip="주워가기"
            value={idea.pickupCount}
            variant="list"
          />
        </div>
      </div>
      {message ? <p className="status-text">{message}</p> : null}
    </article>
  );
}
