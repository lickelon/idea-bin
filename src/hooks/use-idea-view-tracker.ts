'use client';

import { useEffect, useEffectEvent } from 'react';
import type { ApiResponse } from '@/src/lib/shared/types';

export default function useIdeaViewTracker(
  ideaId: string,
  onRecorded: (viewCount: number) => void,
) {
  const onRecordedEvent = useEffectEvent(onRecorded);

  useEffect(() => {
    let cancelled = false;
    const viewKey = `idea-viewed:${ideaId}`;

    if (window.sessionStorage.getItem(viewKey)) {
      return;
    }

    window.sessionStorage.setItem(viewKey, '1');

    async function recordView() {
      try {
        const response = await fetch(`/api/ideas/${ideaId}/views`, {
          method: 'POST',
        });
        const payload = (await response.json()) as ApiResponse<{ viewCount: number }>;

        if (!payload.ok || cancelled) {
          if (!cancelled) {
            window.sessionStorage.removeItem(viewKey);
          }
          return;
        }

        onRecordedEvent(payload.data.viewCount);
      } catch {
        if (!cancelled) {
          window.sessionStorage.removeItem(viewKey);
        }
      }
    }

    void recordView();

    return () => {
      cancelled = true;
    };
  }, [ideaId]);
}
