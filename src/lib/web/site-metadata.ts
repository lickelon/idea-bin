const DEFAULT_SITE_URL = 'http://localhost:3000';
const DEFAULT_COPY = 'Idea Bin - 버려진 아이디어가 다시 태어나는 곳';
const DEFAULT_DESCRIPTION = '버려진 아이디어가 다시 태어나는 곳';

type IdeaMetadataSource = {
  summary: string | null;
  details: string | null;
  discardReason: string | null;
};

function normalizeSiteUrl(value: string) {
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

function trimText(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

function truncateText(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!configuredUrl) {
    return new URL(DEFAULT_SITE_URL);
  }

  try {
    return new URL(normalizeSiteUrl(configuredUrl));
  } catch {
    return new URL(DEFAULT_SITE_URL);
  }
}

export function getDefaultDescription() {
  return DEFAULT_DESCRIPTION;
}

export function getDefaultCopy() {
  return DEFAULT_COPY;
}

export function getIdeaDescription(source: IdeaMetadataSource) {
  const candidate = source.summary ?? source.details ?? source.discardReason;

  if (!candidate) {
    return DEFAULT_DESCRIPTION;
  }

  return truncateText(trimText(candidate), 140);
}
