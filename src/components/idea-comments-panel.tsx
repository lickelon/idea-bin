import type { FormEventHandler } from 'react';
import { ANONYMOUS_AUTHOR_LABEL } from '@/src/lib/ideas/constants';
import type { CommentItem } from '@/src/lib/ideas/types';
import { formatKoreanDateTime } from '@/src/lib/web/date-format';

type IdeaCommentsPanelProps = {
  commentCount: number;
  commentMessage: string | null;
  comments: CommentItem[];
  onSubmit: FormEventHandler<HTMLFormElement>;
};

export default function IdeaCommentsPanel({
  commentCount,
  commentMessage,
  comments,
  onSubmit,
}: IdeaCommentsPanelProps) {
  return (
    <section className="panel comments-panel">
      <div className="panel-head comments-head">
        <h2>댓글</h2>
        <span className="comments-count">{`${commentCount}개`}</span>
      </div>
      <div className="comment-compose">
        <form className="stack-form" onSubmit={onSubmit}>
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
        {comments.length === 0 ? (
          <div className="empty-state">
            <strong>댓글이 없습니다.</strong>
          </div>
        ) : (
          comments.map((comment) => (
            <article key={comment.id} className="comment-card">
              <div className="card-meta">
                <span>{ANONYMOUS_AUTHOR_LABEL}</span>
                <span>{formatKoreanDateTime(comment.createdAt)}</span>
              </div>
              <p>{comment.body}</p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
