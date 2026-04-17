import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import type { ApiResponse } from '@/src/lib/shared/types';

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data } satisfies ApiResponse<T>, init);
}

export function fail(message: string, status = 400) {
  return NextResponse.json(
    { ok: false, message } satisfies ApiResponse<never>,
    { status },
  );
}

function reportServerError(error: unknown) {
  console.error('[idea-bin]', error);
}

export function getErrorMessage(error: unknown) {
  if (error instanceof ZodError) {
    return error.issues[0]?.message ?? '입력값이 올바르지 않습니다.';
  }

  if (error instanceof SyntaxError) {
    return '요청 형식이 올바르지 않습니다.';
  }

  reportServerError(error);

  return '요청을 처리하지 못했습니다.';
}

export function getErrorStatus(error: unknown) {
  if (error instanceof ZodError || error instanceof SyntaxError) {
    return 400;
  }

  return 500;
}
