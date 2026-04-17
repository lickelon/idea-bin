import {
  createDetailOpenGraphImage,
  getOpenGraphAlt,
  openGraphContentType,
  openGraphSize,
} from '@/src/lib/web/opengraph';
import { getIdeaMetadata } from '@/src/lib/ideas/service';
import { ideaIdParamSchema } from '@/src/lib/ideas/validation';
import {
  getDefaultDescription,
  getIdeaDescription,
} from '@/src/lib/web/site-metadata';

export const alt = getOpenGraphAlt();
export const size = openGraphSize;
export const contentType = openGraphContentType;

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const parsedParams = ideaIdParamSchema.safeParse(await params);

  if (!parsedParams.success) {
    return createDetailOpenGraphImage({
      title: 'Idea Bin',
      description: getDefaultDescription(),
      contentPaddingLeft: 18,
    });
  }

  const idea = await getIdeaMetadata(parsedParams.data.id);

  if (!idea) {
    return createDetailOpenGraphImage({
      title: 'Idea Bin',
      description: getDefaultDescription(),
      contentPaddingLeft: 18,
    });
  }

  return createDetailOpenGraphImage({
    title: idea.title,
    description: getIdeaDescription(idea),
    contentPaddingLeft: 18,
  });
}
