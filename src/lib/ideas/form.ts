import { readNullableText } from '@/src/lib/web/form-data';

export function readIdeaFormPayload(formData: FormData) {
  return {
    title: String(formData.get('title') ?? '').trim(),
    summary: readNullableText(formData, 'summary'),
    details: readNullableText(formData, 'details'),
    discardReason: readNullableText(formData, 'discardReason'),
  };
}

export function readCommentFormPayload(formData: FormData) {
  return {
    body: String(formData.get('body') ?? ''),
  };
}
