import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import IdeaDetailClient from '@/src/components/idea-detail-client';
import { getIdeaDetail, getIdeaMetadata } from '@/src/lib/ideas/service';
import type { IdeaDetail } from '@/src/lib/ideas/types';
import { ideaIdParamSchema } from '@/src/lib/ideas/validation';
import { readClientTokenHash } from '@/src/lib/security/client-token';
import { getErrorMessage } from '@/src/lib/web/http';
import { getOpenGraphAlt } from '@/src/lib/web/opengraph';
import {
  getDefaultDescription,
  getIdeaDescription,
} from '@/src/lib/web/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const parsedParams = ideaIdParamSchema.safeParse(await params);

  if (!parsedParams.success) {
    return {
      title: '아이디어',
      description: getDefaultDescription(),
    };
  }

  const { id } = parsedParams.data;

  try {
    const idea = await getIdeaMetadata(id);

    if (!idea) {
      return {
        title: '아이디어',
        description: getDefaultDescription(),
      };
    }

    const description = getIdeaDescription(idea);

    return {
      title: idea.title,
      description,
      alternates: {
        canonical: `/ideas/${id}`,
      },
      openGraph: {
        title: idea.title,
        description,
        type: 'article',
        url: `/ideas/${id}`,
        images: [
          {
            url: `/ideas/${id}/opengraph-image`,
            width: 1200,
            height: 630,
            alt: getOpenGraphAlt(idea.title),
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: idea.title,
        description,
        images: [`/ideas/${id}/opengraph-image`],
      },
    };
  } catch {
    return {
      title: '아이디어',
      description: getDefaultDescription(),
    };
  }
}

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
