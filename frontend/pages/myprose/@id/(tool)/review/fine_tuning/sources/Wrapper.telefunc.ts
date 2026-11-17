import { SourcesData } from '#/lib/ReviewResponse.ts';
import { onReview, ReviewData } from '../../Page.telefunc';

export const onSources = (data: ReviewData) =>
  onReview<SourcesData>('sources', data);
