import type { NextRequest } from 'next/server';
import { incrementIdeaView } from '@/src/lib/ideas/service';
import { ideaIdParamSchema } from '@/src/lib/ideas/validation';
import { getErrorMessage, getErrorStatus, fail, ok } from '@/src/lib/web/http';

export const dynamic = 'force-dynamic';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = ideaIdParamSchema.parse(await params);
    const result = await incrementIdeaView(id);

    if (result.status === 'not_found') {
      return fail('아이디어를 찾을 수 없습니다.', 404);
    }

    return ok({ viewCount: result.viewCount });
  } catch (error) {
    return fail(getErrorMessage(error), getErrorStatus(error));
  }
}
