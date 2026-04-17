'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import IdeaCommentsPanel from '@/src/components/idea-comments-panel';
import IdeaDetailBody from '@/src/components/idea-detail-body';
import IdeaDetailHeader from '@/src/components/idea-detail-header';
import IdeaEditForm from '@/src/components/idea-edit-form';
import ToastMessage from '@/src/components/toast-message';
import useAutoDismissMessage from '@/src/hooks/use-auto-dismiss-message';
import useEditExpiration from '@/src/hooks/use-edit-expiration';
import useIdeaReaction from '@/src/hooks/use-idea-reaction';
import useIdeaViewTracker from '@/src/hooks/use-idea-view-tracker';
import { readCommentFormPayload, readIdeaFormPayload } from '@/src/lib/ideas/form';
import type {
  CommentMutation,
  IdeaDetail,
} from '@/src/lib/ideas/types';
import type { ApiResponse } from '@/src/lib/shared/types';

type IdeaDetailClientProps = {
  initialIdea: IdeaDetail;
};

export default function IdeaDetailClient({
  initialIdea,
}: IdeaDetailClientProps) {
  const router = useRouter();
  const [idea, setIdea] = useState(initialIdea);
  const [editMode, setEditMode] = useState(false);
  const [editMessage, setEditMessage] = useState<string | null>(null);
  const [commentMessage, setCommentMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useAutoDismissMessage();
  const editExpired = useEditExpiration(idea.editableUntil, () => {
    setEditMode(false);
  });
  const { pendingType, handleReaction } = useIdeaReaction({
    ideaId: idea.id,
    onMutation: (mutation) => {
      setIdea((current) => ({
        ...current,
        likeCount: mutation.likeCount,
        pickupCount: mutation.pickupCount,
        viewerReaction: {
          ...current.viewerReaction,
          [mutation.type]: mutation.active,
        },
      }));
    },
    onError: setEditMessage,
    onToast: setToastMessage,
  });
  const canManage = idea.isOwner && !editExpired;

  useIdeaViewTracker(initialIdea.id, (viewCount) => {
    setIdea((current) => ({
      ...current,
      viewCount,
    }));
  });

  async function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEditMessage(null);

    const formData = new FormData(event.currentTarget);
    const payload = readIdeaFormPayload(formData);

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
    const payload = readCommentFormPayload(formData);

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
        <section className="detail-layout">
          <article className="panel detail-panel">
            <IdeaDetailHeader
              canManage={canManage}
              editMode={editMode}
              idea={idea}
              onDelete={() => void handleDelete()}
              onReaction={handleReaction}
              onToggleEdit={() => setEditMode((current) => !current)}
              pendingType={pendingType}
            />
            <IdeaDetailBody
              details={idea.details}
              discardReason={idea.discardReason}
            />

            {editMode && canManage ? (
              <IdeaEditForm idea={idea} onSubmit={handleEdit} />
            ) : null}

            {editMessage ? <p className="status-text">{editMessage}</p> : null}
          </article>
        </section>

        <section className="detail-grid">
          <IdeaCommentsPanel
            commentCount={idea.commentCount}
            commentMessage={commentMessage}
            comments={idea.comments}
            onSubmit={handleComment}
          />
        </section>
      </div>
      <ToastMessage message={toastMessage} />
    </main>
  );
}
