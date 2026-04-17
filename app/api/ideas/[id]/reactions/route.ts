import type { NextRequest } from 'next/server';
import { toggleReaction } from '@/src/lib/ideas/service';
import { ideaIdParamSchema, reactionPayloadSchema } from '@/src/lib/ideas/validation';
import { getRouteClientContext } from '@/src/lib/security/client-token';
import {
  enforceReactionRateLimit,
  failRateLimit,
} from '@/src/lib/security/rate-limit';
import { getErrorMessage, getErrorStatus, ok, fail } from '@/src/lib/web/http';

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = ideaIdParamSchema.parse(await params);
    const client = getRouteClientContext(request, true);
    const rateLimit = enforceReactionRateLimit(request, client.tokenHash);

    if (!rateLimit.ok) {
      return client.apply(
        failRateLimit(
          { message: '반응을 너무 빠르게 보내고 있습니다. 잠시 후 다시 시도해 주세요.' },
          rateLimit.retryAfterSeconds,
        ),
      );
    }

    if (!client.tokenHash) {
      return fail('반응을 저장할 수 없습니다.', 500);
    }

    const payload = reactionPayloadSchema.parse(await request.json());
    const result = await toggleReaction(id, payload.type, client.tokenHash);

    if (result.status === 'not_found') {
      return fail('아이디어를 찾을 수 없습니다.', 404);
    }

    return client.apply(ok(result.mutation));
  } catch (error) {
    return fail(getErrorMessage(error), getErrorStatus(error));
  }
}
