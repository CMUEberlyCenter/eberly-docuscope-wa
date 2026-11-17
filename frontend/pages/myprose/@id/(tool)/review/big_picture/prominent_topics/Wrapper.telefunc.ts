import { ProminentTopicsData } from '#/lib/ReviewResponse.ts';
import { ReviewData, onReview } from '../../Page.telefunc';

export const onProminentTopics = (data: ReviewData) =>
  onReview<ProminentTopicsData>('prominent_topics', data);
