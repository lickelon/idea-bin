import type { NextRequest } from 'next/server';
import { getRouteClientContext } from '@/src/lib/client-token';
import { createComment } from '@/src/lib/idea-service';
import { getErrorMessage, getErrorStatus, ok, fail } from '@/src/lib/http';
import { commentPayloadSchema, ideaIdParamSchema } from '@/src/lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = ideaIdParamSchema.parse(await params);
    const payload = commentPayloadSchema.parse(await request.json());
    const client = getRouteClientContext(request, true);
    const result = await createComment(id, payload);

    if (result.status === 'not_found') {
      return fail('아이디어를 찾을 수 없습니다.', 404);
    }

    return client.apply(ok(result.mutation, { status: 201 }));
  } catch (error) {
    return fail(getErrorMessage(error), getErrorStatus(error));
  }
}
