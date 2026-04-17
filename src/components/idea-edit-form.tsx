import type { FormEventHandler } from 'react';
import type { IdeaDetail } from '@/src/lib/ideas/types';

type IdeaEditFormProps = {
  idea: IdeaDetail;
  onSubmit: FormEventHandler<HTMLFormElement>;
};

export default function IdeaEditForm({ idea, onSubmit }: IdeaEditFormProps) {
  return (
    <form className="stack-form separated" onSubmit={onSubmit}>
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
        <input defaultValue={idea.summary ?? ''} name="summary" maxLength={160} />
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
  );
}
