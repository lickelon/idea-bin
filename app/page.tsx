import HomeClient from '@/src/components/home-client';
import { readClientTokenHash } from '@/src/lib/client-token';
import { getErrorMessage } from '@/src/lib/http';
import { listIdeas } from '@/src/lib/idea-service';
import type { IdeaListItem } from '@/src/lib/types';

export const dynamic = 'force-dynamic';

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
