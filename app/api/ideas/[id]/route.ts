import type { NextRequest } from 'next/server';
import {
  deleteIdea,
  getIdeaDetail,
  updateIdea,
} from '@/src/lib/ideas/service';
import { ideaIdParamSchema, ideaPayloadSchema } from '@/src/lib/ideas/validation';
import { getRouteClientContext } from '@/src/lib/security/client-token';
import { getErrorMessage, getErrorStatus, ok, fail } from '@/src/lib/web/http';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = ideaIdParamSchema.parse(await params);
    const client = getRouteClientContext(request);
    const idea = await getIdeaDetail(id, client.tokenHash);

    if (!idea) {
      return fail('아이디어를 찾을 수 없습니다.', 404);
    }

    return ok(idea);
  } catch (error) {
    return fail(getErrorMessage(error), getErrorStatus(error));
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = ideaIdParamSchema.parse(await params);
    const payload = ideaPayloadSchema.parse(await request.json());
    const client = getRouteClientContext(request);

    if (!client.tokenHash) {
      return fail('수정 권한을 확인할 수 없습니다.', 403);
    }

    const result = await updateIdea(id, payload, client.tokenHash);

    if (result.status === 'not_found') {
      return fail('아이디어를 찾을 수 없습니다.', 404);
    }

    if (result.status === 'forbidden') {
      return fail('같은 브라우저에서 작성한 글만 수정할 수 있습니다.', 403);
    }

    if (result.status === 'locked') {
      return fail('수정 가능 시간이 지났습니다.', 409);
    }

    return ok(result.idea);
  } catch (error) {
    return fail(getErrorMessage(error), getErrorStatus(error));
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = ideaIdParamSchema.parse(await params);
    const client = getRouteClientContext(request);

    if (!client.tokenHash) {
      return fail('삭제 권한을 확인할 수 없습니다.', 403);
    }

    const result = await deleteIdea(id, client.tokenHash);

    if (result.status === 'not_found') {
      return fail('아이디어를 찾을 수 없습니다.', 404);
    }

    if (result.status === 'forbidden') {
      return fail('같은 브라우저에서 작성한 글만 삭제할 수 있습니다.', 403);
    }

    if (result.status === 'locked') {
      return fail('삭제 가능 시간이 지났습니다.', 409);
    }

    return ok({ id });
  } catch (error) {
    return fail(getErrorMessage(error), getErrorStatus(error));
  }
}
