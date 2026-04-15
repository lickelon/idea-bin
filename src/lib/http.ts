import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import type { ApiResponse } from '@/src/lib/types';

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data } satisfies ApiResponse<T>, init);
}

export function fail(message: string, status = 400) {
  return NextResponse.json(
    { ok: false, message } satisfies ApiResponse<never>,
    { status },
  );
}

export function getErrorMessage(error: unknown) {
  if (error instanceof ZodError) {
    return error.issues[0]?.message ?? '입력값이 올바르지 않습니다.';
  }

  if (error instanceof SyntaxError) {
    return '요청 형식이 올바르지 않습니다.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return '알 수 없는 오류가 발생했습니다.';
}

export function getErrorStatus(error: unknown) {
  if (error instanceof ZodError || error instanceof SyntaxError) {
    return 400;
  }

  return 500;
}

