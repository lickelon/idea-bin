import { z } from 'zod';

function nullableTrimmedText(max: number, message: string) {
  return z.preprocess((value) => {
    if (typeof value !== 'string') {
      return value ?? null;
    }

    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  }, z.string().max(max, message).nullable());
}

export const ideaPayloadSchema = z.object({
  title: z.string().trim().min(2, '제목은 2자 이상이어야 합니다.').max(80, '제목은 80자 이하여야 합니다.'),
  summary: nullableTrimmedText(160, '한 줄 설명은 160자 이하여야 합니다.'),
  details: nullableTrimmedText(5000, '상세 메모는 5000자 이하여야 합니다.'),
  discardReason: nullableTrimmedText(240, '버리는 이유는 240자 이하여야 합니다.'),
});

export const ideaSearchSchema = z.object({
  query: z.string().trim().max(100, '검색어는 100자 이하여야 합니다.').default(''),
});

export const commentPayloadSchema = z.object({
  body: z.string().trim().min(1, '댓글 내용을 입력해 주세요.').max(400, '댓글은 400자 이하여야 합니다.'),
});

export const reactionPayloadSchema = z.object({
  type: z.enum(['like', 'pickup']),
});

export const ideaIdParamSchema = z.object({
  id: z.string().uuid('올바르지 않은 아이디어 ID입니다.'),
});
