import type { NextRequest } from 'next/server';
import { getRouteClientContext } from '@/src/lib/client-token';
import { getErrorMessage, getErrorStatus, ok, fail } from '@/src/lib/http';
import { toggleReaction } from '@/src/lib/idea-service';
import { ideaIdParamSchema, reactionPayloadSchema } from '@/src/lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = ideaIdParamSchema.parse(await params);
    const payload = reactionPayloadSchema.parse(await request.json());
    const client = getRouteClientContext(request, true);

    if (!client.tokenHash) {
      return fail('반응을 저장할 수 없습니다.', 500);
    }

    const result = await toggleReaction(id, payload.type, client.tokenHash);

    if (result.status === 'not_found') {
      return fail('아이디어를 찾을 수 없습니다.', 404);
    }

    return client.apply(ok(result.mutation));
  } catch (error) {
    return fail(getErrorMessage(error), getErrorStatus(error));
  }
}
