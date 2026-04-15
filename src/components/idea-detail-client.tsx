'use client';

import { Eye, Heart, Inbox, MessageCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import BackLink from '@/src/components/back-link';
import MetricChip from '@/src/components/metric-chip';
import ToastMessage from '@/src/components/toast-message';
import { copyIdeaLink } from '@/src/lib/client-share';
import { formatKoreanDateTime } from '@/src/lib/date-format';
import { readNullableText } from '@/src/lib/form-data';
import type {
  ApiResponse,
  CommentMutation,
  IdeaDetail,
  ReactionMutation,
  ReactionType,
} from '@/src/lib/types';

type IdeaDetailClientProps = {
  initialIdea: IdeaDetail;
};

function isEditExpired(editableUntil: string) {
  return new Date(editableUntil).getTime() <= Date.now();
}

export default function IdeaDetailClient({
  initialIdea,
}: IdeaDetailClientProps) {
  const router = useRouter();
  const [idea, setIdea] = useState(initialIdea);
  const [editMode, setEditMode] = useState(false);
  const [reactionPending, setReactionPending] = useState<ReactionType | null>(null);
  const [editMessage, setEditMessage] = useState<string | null>(null);
  const [commentMessage, setCommentMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [editExpired, setEditExpired] = useState(() =>
    isEditExpired(initialIdea.editableUntil),
  );
  const hasBodyContent = Boolean(idea.details || idea.discardReason);
  const canManage = idea.isOwner && !editExpired;

  useEffect(() => {
    let cancelled = false;
    const viewKey = `idea-viewed:${initialIdea.id}`;

    if (window.sessionStorage.getItem(viewKey)) {
      return;
    }

    window.sessionStorage.setItem(viewKey, '1');

    async function recordView() {
      try {
        const response = await fetch(`/api/ideas/${initialIdea.id}/views`, {
          method: 'POST',
        });
        const payload = (await response.json()) as ApiResponse<{ viewCount: number }>;

        if (!payload.ok || cancelled) {
          if (!cancelled) {
            window.sessionStorage.removeItem(viewKey);
          }
          return;
        }

        setIdea((current) => ({
          ...current,
          viewCount: payload.data.viewCount,
        }));
      } catch {
        if (!cancelled) {
          window.sessionStorage.removeItem(viewKey);
        }
        return;
      }
    }

    void recordView();

    return () => {
      cancelled = true;
    };
  }, [initialIdea.id]);

  useEffect(() => {
    const expiresAt = new Date(idea.editableUntil).getTime();
    const remaining = expiresAt - Date.now();

    if (remaining <= 0) {
      setEditExpired(true);
      return;
    }

    setEditExpired(false);
    const timeoutId = window.setTimeout(() => {
      setEditExpired(true);
      setEditMode(false);
    }, remaining);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [idea.editableUntil]);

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

  async function handleReaction(type: ReactionType) {
    setReactionPending(type);
    setEditMessage(null);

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
        setEditMessage(payload.message);
        return;
      }

      setIdea((current) => ({
        ...current,
        likeCount: payload.data.likeCount,
        pickupCount: payload.data.pickupCount,
        viewerReaction: {
          ...current.viewerReaction,
          [payload.data.type]: payload.data.active,
        },
      }));

      if (type === 'pickup') {
        try {
          await copyIdeaLink(idea.id);
          setToastMessage('링크를 복사했습니다.');
        } catch {
          setToastMessage('주워가기는 반영됐지만 링크를 복사하지 못했습니다.');
        }
      }
    } catch {
      setEditMessage('반응을 저장하지 못했습니다.');
    } finally {
      setReactionPending(null);
    }
  }

  async function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEditMessage(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      title: String(formData.get('title') ?? '').trim(),
      summary: readNullableText(formData, 'summary'),
      details: readNullableText(formData, 'details'),
      discardReason: readNullableText(formData, 'discardReason'),
    };

    try {
      const response = await fetch(`/api/ideas/${idea.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ApiResponse<IdeaDetail>;

      if (!result.ok) {
        setEditMessage(result.message);
        return;
      }

      setIdea(result.data);
      setEditMode(false);
      setEditMessage('아이디어를 수정했습니다.');
    } catch {
      setEditMessage('아이디어를 수정하지 못했습니다.');
    }
  }

  async function handleDelete() {
    setEditMessage(null);

    if (!window.confirm('이 아이디어를 삭제하시겠습니까?')) {
      return;
    }

    try {
      const response = await fetch(`/api/ideas/${idea.id}`, {
        method: 'DELETE',
      });
      const payload = (await response.json()) as ApiResponse<{ id: string }>;

      if (!payload.ok) {
        setEditMessage(payload.message);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setEditMessage('아이디어를 삭제하지 못했습니다.');
    }
  }

  async function handleComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCommentMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      body: String(formData.get('body') ?? ''),
    };

    try {
      const response = await fetch(`/api/ideas/${idea.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ApiResponse<CommentMutation>;

      if (!result.ok) {
        setCommentMessage(result.message);
        return;
      }

      form.reset();
      setCommentMessage('댓글을 남겼습니다.');
      setIdea((current) => ({
        ...current,
        commentCount: result.data.commentCount,
        comments: [...current.comments, result.data.comment],
      }));
    } catch {
      setCommentMessage('댓글을 저장하지 못했습니다.');
    }
  }

  return (
    <main className="page-shell">
      <div className="detail-shell">
        <div className="detail-topbar">
          <BackLink />
          <div className="detail-top-meta">
            <span>{idea.authorLabel}</span>
            <span>{formatKoreanDateTime(idea.createdAt)}</span>
          </div>
        </div>

        <section className="detail-layout">
          <article className="panel detail-panel">
            <div className="detail-head">
              <div className="detail-kicker">
                <MetricChip
                  ariaLabel={`조회수 ${idea.viewCount}회`}
                  icon={Eye}
                  tooltip="조회수"
                  value={idea.viewCount}
                  variant="detail"
                />
                <MetricChip
                  ariaLabel={`댓글 ${idea.commentCount}개`}
                  icon={MessageCircle}
                  tooltip="댓글"
                  value={idea.commentCount}
                  variant="detail"
                />
                <MetricChip
                  active={idea.viewerReaction.like}
                  ariaLabel={idea.viewerReaction.like ? '좋아요 취소' : '좋아요'}
                  disabled={reactionPending !== null}
                  fillWhenActive
                  icon={Heart}
                  onClick={() => void handleReaction('like')}
                  pressed={idea.viewerReaction.like}
                  tooltip="좋아요"
                  value={idea.likeCount}
                  variant="detail"
                />
                <MetricChip
                  active={idea.viewerReaction.pickup}
                  ariaLabel={idea.viewerReaction.pickup ? '주워가기 취소' : '주워가기'}
                  disabled={reactionPending !== null}
                  icon={Inbox}
                  onClick={() => void handleReaction('pickup')}
                  pressed={idea.viewerReaction.pickup}
                  tooltip="주워가기"
                  value={idea.pickupCount}
                  variant="detail"
                />
              </div>
              <div className="detail-title-row">
                <h1>{idea.title}</h1>
                {canManage ? (
                  <div className="detail-title-actions">
                    <button
                      className="secondary-button"
                      onClick={() => setEditMode((current) => !current)}
                      type="button"
                    >
                      {editMode ? '닫기' : '수정'}
                    </button>
                    <button
                      className="danger-button"
                      onClick={() => void handleDelete()}
                      type="button"
                    >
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

            <div className="detail-story-grid">
              {idea.details ? (
                <section className="detail-section-card">
                  <span className="detail-section-label">상세 메모</span>
                  <p>{idea.details}</p>
                </section>
              ) : null}

              {idea.discardReason ? (
                <section className="detail-section-card">
                  <span className="detail-section-label">버리는 이유</span>
                  <p>{idea.discardReason}</p>
                </section>
              ) : null}

              {!hasBodyContent ? (
                <div className="detail-empty minimal">
                  <strong>본문 없음</strong>
                  <p>제목만 등록된 아이디어입니다.</p>
                </div>
              ) : null}
            </div>

            {editMode && canManage ? (
              <form className="stack-form separated" onSubmit={handleEdit}>
                <label className="field">
                  <span>제목</span>
                  <input
                    defaultValue={idea.title}
                    name="title"
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </label>
                <label className="field">
                  <span>한 줄 설명</span>
                  <input
                    defaultValue={idea.summary ?? ''}
                    name="summary"
                    maxLength={160}
                  />
                </label>
                <label className="field">
                  <span>상세 메모</span>
                  <textarea
                    defaultValue={idea.details ?? ''}
                    name="details"
                    rows={6}
                    maxLength={5000}
                  />
                </label>
                <label className="field">
                  <span>버리는 이유</span>
                  <textarea
                    defaultValue={idea.discardReason ?? ''}
                    name="discardReason"
                    rows={3}
                    maxLength={240}
                  />
                </label>
                <button className="primary-button" type="submit">
                  저장
                </button>
              </form>
            ) : null}

            {editMessage ? <p className="status-text">{editMessage}</p> : null}
          </article>
        </section>

        <section className="detail-grid">
          <section className="panel comments-panel">
            <div className="panel-head comments-head">
              <h2>댓글</h2>
              <span className="comments-count">
                {`${idea.commentCount}개`}
              </span>
            </div>
            <div className="comment-compose">
              <form className="stack-form" onSubmit={handleComment}>
                <div className="field">
                  <textarea
                    aria-label="댓글"
                    name="body"
                    rows={4}
                    minLength={1}
                    maxLength={400}
                    required
                  />
                </div>
                <button className="primary-button" type="submit">
                  등록
                </button>
              </form>
            </div>
            {commentMessage ? <p className="status-text">{commentMessage}</p> : null}
            <div className="comment-list">
              {idea.comments.length === 0 ? (
                <div className="empty-state">
                  <strong>댓글이 없습니다.</strong>
                </div>
              ) : (
                idea.comments.map((comment) => (
                  <article key={comment.id} className="comment-card">
                    <div className="card-meta">
                      <span>{comment.authorLabel}</span>
                      <span>{formatKoreanDateTime(comment.createdAt)}</span>
                    </div>
                    <p>{comment.body}</p>
                  </article>
                ))
              )}
            </div>
          </section>
        </section>
      </div>
      <ToastMessage message={toastMessage} />
    </main>
  );
}
