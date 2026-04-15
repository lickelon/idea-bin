import { fail } from '@/src/lib/http';

export const dynamic = 'force-dynamic';

export async function POST() {
  return fail('신고 기능은 제거되었습니다.', 404);
}
