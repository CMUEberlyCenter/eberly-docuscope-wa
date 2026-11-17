import { onOnTopic, ReviewData } from '../../Page.telefunc';

export const onTermMatrix = (data: ReviewData) =>
  onOnTopic('term_matrix', data.document);
