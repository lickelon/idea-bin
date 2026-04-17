'use client';

import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { startTransition, useEffect, useEffectEvent, useRef, useState } from 'react';
import IdeaCard from '@/src/components/idea-card';
import ToastMessage from '@/src/components/toast-message';
import useAutoDismissMessage from '@/src/hooks/use-auto-dismiss-message';
import type { IdeaFeedItem, ReactionMutation } from '@/src/lib/ideas/types';
import type { ApiResponse } from '@/src/lib/shared/types';

type HomeClientProps = {
  initialIdeas: IdeaFeedItem[];
  initialError: string | null;
};

const SEARCH_DEBOUNCE_MS = 250;

export default function HomeClient({
  initialIdeas,
  initialError,
}: HomeClientProps) {
  const [ideas, setIdeas] = useState(initialIdeas);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedMessage, setFeedMessage] = useState<string | null>(initialError);
  const [toastMessage, setToastMessage] = useAutoDismissMessage();
  const skipFirstFetch = useRef(true);

  const loadIdeas = useEffectEvent(async (term: string) => {
    setLoading(true);
    setFeedMessage(null);

    try {
      const response = await fetch(`/api/ideas?query=${encodeURIComponent(term)}`);
      const payload = (await response.json()) as ApiResponse<IdeaFeedItem[]>;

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
