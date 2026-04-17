import type { Metadata } from 'next';
import HomeClient from '@/src/components/home-client';
import type { IdeaListItem } from '@/src/lib/ideas/types';
import { readClientTokenHash } from '@/src/lib/security/client-token';
import { listIdeas } from '@/src/lib/ideas/service';
import { getErrorMessage } from '@/src/lib/web/http';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Idea Bin - 버려진 아이디어가 다시 태어나는 곳',
};

export default async function HomePage() {
  const viewerHash = await readClientTokenHash();
  let initialIdeas: IdeaListItem[] = [];
  let initialError: string | null = null;

  try {
    initialIdeas = await listIdeas('', viewerHash);
  } catch (error) {
    initialError = getErrorMessage(error);
  }

  return <HomeClient initialError={initialError} initialIdeas={initialIdeas} />;
}
