'use client';

import { useEffect, useState } from 'react';

export default function useAutoDismissMessage(timeoutMs = 2200) {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setMessage(null);
    }, timeoutMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [message, timeoutMs]);

  return [message, setMessage] as const;
}
