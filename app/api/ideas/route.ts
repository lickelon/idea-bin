import type { NextRequest } from 'next/server';
import { getRouteClientContext } from '@/src/lib/client-token';
import { getErrorMessage, getErrorStatus, ok, fail } from '@/src/lib/http';
import { createIdea, listIdeas } from '@/src/lib/idea-service';
import {
  enforceCreateIdeaRateLimit,
  failRateLimit,
} from '@/src/lib/rate-limit';
import {
  ideaPayloadSchema,
  ideaSearchSchema,
} from '@/src/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const search = ideaSearchSchema.parse({
      query: request.nextUrl.searchParams.get('query') ?? '',
    });
    const client = getRouteClientContext(request);
    const ideas = await listIdeas(search.query, client.tokenHash);

    return ok(ideas);
  } catch (error) {
    return fail(getErrorMessage(error), getErrorStatus(error));
  }
}

export async function POST(request: NextRequest) {
  try {
    const client = getRouteClientContext(request, true);
    const rateLimit = enforceCreateIdeaRateLimit(request, client.tokenHash);

    if (!rateLimit.ok) {
      return client.apply(
        failRateLimit(
          { message: '아이디어를 너무 빠르게 버리고 있습니다. 잠시 후 다시 시도해 주세요.' },
          rateLimit.retryAfterSeconds,
        ),
      );
    }

    if (!client.tokenHash) {
      return fail('브라우저 식별자를 만들지 못했습니다.', 500);
    }

    const payload = ideaPayloadSchema.parse(await request.json());
    const created = await createIdea(payload, client.tokenHash);

    return client.apply(ok(created, { status: 201 }));
  } catch (error) {
    return fail(getErrorMessage(error), getErrorStatus(error));
  }
}
