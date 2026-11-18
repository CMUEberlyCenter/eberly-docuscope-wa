import { LinesOfArgumentsData } from '#/lib/ReviewResponse.ts';
import { onReview, ReviewData } from '../../Page.telefunc';

export const onLinesOfArguments = (data: ReviewData) =>
  onReview<LinesOfArgumentsData>('lines_of_arguments', data);
