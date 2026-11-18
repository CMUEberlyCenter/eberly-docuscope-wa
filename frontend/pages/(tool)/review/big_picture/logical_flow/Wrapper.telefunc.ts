import { LogicalFlowData } from '#/lib/ReviewResponse.ts';
import { ReviewData, onReview } from '../../Page.telefunc';

export const onLogicalFlow = (data: ReviewData) =>
  onReview<LogicalFlowData>('logical_flow', data);
