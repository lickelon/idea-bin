import { notFound } from 'next/navigation';
import IdeaDetailClient from '@/src/components/idea-detail-client';
import { readClientTokenHash } from '@/src/lib/client-token';
import { getErrorMessage } from '@/src/lib/http';
import { getIdeaDetail } from '@/src/lib/idea-service';
import type { IdeaDetail } from '@/src/lib/types';
import { ideaIdParamSchema } from '@/src/lib/validation';

export const dynamic = 'force-dynamic';

export default async function IdeaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const parsedParams = ideaIdParamSchema.safeParse(await params);

  if (!parsedParams.success) {
    notFound();
  }

  const { id } = parsedParams.data;
  const viewerHash = await readClientTokenHash();
  let idea: IdeaDetail | null = null;
  let loadError: string | null = null;

  try {
    idea = await getIdeaDetail(id, viewerHash);
  } catch (error) {
    loadError = getErrorMessage(error);
  }

  if (loadError) {
    return (
      <main className="page-shell">
        <section className="panel setup-panel">
          <h1>상세 페이지를 불러오지 못했습니다</h1>
          <p>{loadError}</p>
        </section>
      </main>
    );
  }

  if (!idea) {
    notFound();
  }

  return <IdeaDetailClient initialIdea={idea} />;
}
