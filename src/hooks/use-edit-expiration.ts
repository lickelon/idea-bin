'use client';

import { useEffect, useEffectEvent, useState } from 'react';

function isExpired(editableUntil: string) {
  return new Date(editableUntil).getTime() <= Date.now();
}

export default function useEditExpiration(
  editableUntil: string,
  onExpire?: () => void,
) {
  const [, forceRender] = useState(0);
  const onExpireEvent = useEffectEvent(() => {
    onExpire?.();
  });

  useEffect(() => {
    const expiresAt = new Date(editableUntil).getTime();
    const remaining = expiresAt - Date.now();

    if (remaining <= 0) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      forceRender((current) => current + 1);
      onExpireEvent();
    }, remaining);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [editableUntil]);

  return isExpired(editableUntil);
}
