'use client';

import { useState } from 'react';
import { copyIdeaLink } from '@/src/lib/web/client-share';
import type {
  ReactionMutation,
  ReactionType,
} from '@/src/lib/ideas/types';
import type { ApiResponse } from '@/src/lib/shared/types';

type UseIdeaReactionOptions = {
  ideaId: string;
  onMutation: (mutation: ReactionMutation) => void;
  onError: (message: string | null) => void;
  onToast?: (message: string) => void;
};

export default function useIdeaReaction({
  ideaId,
  onMutation,
  onError,
  onToast,
}: UseIdeaReactionOptions) {
  const [pendingType, setPendingType] = useState<ReactionType | null>(null);

  async function handleReaction(type: ReactionType) {
    setPendingType(type);
    onError(null);

    try {
      const response = await fetch(`/api/ideas/${ideaId}/reactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type }),
      });
      const payload = (await response.json()) as ApiResponse<ReactionMutation>;

      if (!payload.ok) {
        onError(payload.message);
        return;
      }

      onMutation(payload.data);

      if (type === 'pickup') {
        try {
          await copyIdeaLink(ideaId);
          onToast?.('링크를 복사했습니다.');
        } catch {
          onToast?.('주워가기는 반영됐지만 링크를 복사하지 못했습니다.');
        }
      }
    } catch {
      onError('반응을 저장하지 못했습니다.');
    } finally {
      setPendingType(null);
    }
  }

  return {
    pendingType,
    handleReaction,
  };
}
