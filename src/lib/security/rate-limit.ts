import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import type { ApiResponse } from '@/src/lib/shared/types';

type RateLimitPolicy = {
  bucket: string;
  max: number;
  message: string;
  windowMs: number;
};

type RateLimitResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      retryAfterSeconds: number;
    };

declare global {
  var __ideaBinRateLimitStore:
    | Map<string, number[]>
    | undefined;
}

const DEFAULT_MESSAGE = '요청이 너무 빠릅니다. 잠시 후 다시 시도해 주세요.';

function getRateLimitStore() {
  if (!globalThis.__ideaBinRateLimitStore) {
    globalThis.__ideaBinRateLimitStore = new Map();
  }

  return globalThis.__ideaBinRateLimitStore;
}

function getClientIp(request: NextRequest) {
  const realIp = request.headers.get('x-real-ip');
  if (realIp?.trim()) {
    return realIp.trim();
  }

  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const [firstIp] = forwardedFor.split(',');
    return firstIp?.trim() || 'unknown';
  }

  return 'unknown';
}

function createRateLimitKey(
  bucket: string,
  request: NextRequest,
  tokenHash: string | null,
) {
  const ip = getClientIp(request);
  return `${bucket}:${ip}:${tokenHash ?? 'anonymous'}`;
}

function runRateLimit(
  request: NextRequest,
  tokenHash: string | null,
  policy: RateLimitPolicy,
): RateLimitResult {
  const store = getRateLimitStore();
  const now = Date.now();
  const key = createRateLimitKey(policy.bucket, request, tokenHash);
  const timestamps = store.get(key) ?? [];
  const recentTimestamps = timestamps.filter(
    (timestamp) => now - timestamp < policy.windowMs,
  );

  if (recentTimestamps.length >= policy.max) {
    const oldestTimestamp = recentTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestTimestamp + policy.windowMs - now) / 1000),
    );

    store.set(key, recentTimestamps);
    return { ok: false, retryAfterSeconds };
  }

  recentTimestamps.push(now);
  store.set(key, recentTimestamps);

  if (store.size > 5000) {
    for (const [entryKey, entryTimestamps] of store.entries()) {
      const nextTimestamps = entryTimestamps.filter(
        (timestamp) => now - timestamp < policy.windowMs,
      );

      if (nextTimestamps.length === 0) {
        store.delete(entryKey);
      } else {
        store.set(entryKey, nextTimestamps);
      }
    }
  }

  return { ok: true };
}

export function failRateLimit(
  policy: Pick<RateLimitPolicy, 'message'>,
  retryAfterSeconds: number,
) {
  return NextResponse.json(
    { ok: false, message: policy.message } satisfies ApiResponse<never>,
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
      },
    },
  );
}

export function enforceCreateIdeaRateLimit(
  request: NextRequest,
  tokenHash: string | null,
) {
  return runRateLimit(request, tokenHash, {
    bucket: 'ideas:create',
    max: 5,
    message: DEFAULT_MESSAGE,
    windowMs: 10_000,
  });
}

export function enforceCreateCommentRateLimit(
  request: NextRequest,
  tokenHash: string | null,
) {
  return runRateLimit(request, tokenHash, {
    bucket: 'ideas:comment',
    max: 15,
    message: DEFAULT_MESSAGE,
    windowMs: 10_000,
  });
}

export function enforceReactionRateLimit(
  request: NextRequest,
  tokenHash: string | null,
) {
  return runRateLimit(request, tokenHash, {
    bucket: 'ideas:reaction',
    max: 40,
    message: DEFAULT_MESSAGE,
    windowMs: 10_000,
  });
}
