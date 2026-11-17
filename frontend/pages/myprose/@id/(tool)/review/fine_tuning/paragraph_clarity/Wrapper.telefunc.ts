import { ParagraphClarityData } from '#/lib/ReviewResponse.ts';
import { ReviewData, onReview } from '../../Page.telefunc';

export const onParagraphClarity = (data: ReviewData) =>
  onReview<ParagraphClarityData>('paragraph_clarity', data);
