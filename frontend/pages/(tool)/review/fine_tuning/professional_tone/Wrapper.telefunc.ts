import { ProfessionalToneData } from '#/lib/ReviewResponse.ts';
import { ReviewData, onReview } from '../../Page.telefunc';

export const onProfessionalTone = (data: ReviewData) =>
  onReview<ProfessionalToneData>('professional_tone', data);
