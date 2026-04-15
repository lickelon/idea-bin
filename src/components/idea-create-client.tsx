'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import BackLink from '@/src/components/back-link';
import { readNullableText } from '@/src/lib/form-data';
import type { ApiResponse, IdeaListItem } from '@/src/lib/types';

export default function IdeaCreateClient() {
  const router = useRouter();
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitMessage(null);
    setSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      title: String(formData.get('title') ?? '').trim(),
      summary: readNullableText(formData, 'summary'),
      details: readNullableText(formData, 'details'),
      discardReason: readNullableText(formData, 'discardReason'),
    };

    try {
      const response = await fetch('/api/ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ApiResponse<IdeaListItem>;

      if (!result.ok) {
        setSubmitMessage(result.message);
        return;
      }

      router.push(`/ideas/${result.data.id}`);
      router.refresh();
    } catch {
      setSubmitMessage('아이디어를 저장하지 못했습니다.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <div className="detail-shell">
        <div className="detail-topbar">
          <BackLink />
        </div>

        <section className="panel detail-panel">
          <div className="panel-head">
            <h2>아이디어 버리기</h2>
          </div>
          <form className="stack-form" onSubmit={handleCreate}>
            <label className="field">
              <span>제목</span>
              <input
                name="title"
                minLength={2}
                maxLength={80}
                placeholder="아이디어 제목"
                required
              />
            </label>
            <label className="field">
              <span>한 줄 설명</span>
              <input name="summary" maxLength={160} placeholder="선택 입력" />
            </label>
            <label className="field">
              <span>상세 메모</span>
              <textarea name="details" rows={6} maxLength={5000} placeholder="선택 입력" />
            </label>
            <label className="field">
              <span>버리는 이유</span>
              <textarea
                name="discardReason"
                rows={3}
                maxLength={240}
                placeholder="선택 입력"
              />
            </label>
            <button className="primary-button" disabled={submitting} type="submit">
              {submitting ? '버리는 중...' : '버리기'}
            </button>
            {submitMessage ? <p className="status-text">{submitMessage}</p> : null}
          </form>
        </section>
      </div>
    </main>
  );
}
