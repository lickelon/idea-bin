import {
  createHomeOpenGraphImage,
  getOpenGraphAlt,
  openGraphContentType,
  openGraphSize,
} from '@/src/lib/web/opengraph';

export const alt = getOpenGraphAlt();
export const size = openGraphSize;
export const contentType = openGraphContentType;

export default async function Image() {
  return createHomeOpenGraphImage();
}
