import { createHash, randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import type { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'idea-bin-client';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 90,
};

export function hashClientToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function readClientTokenHash() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  return token ? hashClientToken(token) : null;
}

export function getRouteClientContext(
  request: NextRequest,
  createIfMissing = false,
) {
  const existingToken = request.cookies.get(COOKIE_NAME)?.value ?? null;
  const token = existingToken ?? (createIfMissing ? randomUUID() : null);

  return {
    tokenHash: token ? hashClientToken(token) : null,
    apply<T extends NextResponse>(response: T) {
      if (!existingToken && token) {
        response.cookies.set(COOKIE_NAME, token, COOKIE_OPTIONS);
      }

      return response;
    },
  };
}

