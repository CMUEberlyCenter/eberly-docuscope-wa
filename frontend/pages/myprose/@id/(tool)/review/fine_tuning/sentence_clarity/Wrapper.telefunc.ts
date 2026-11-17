import { onOnTopic, ReviewData } from '../../Page.telefunc';

export const onSentenceDensity = (data: ReviewData) =>
  onOnTopic('sentence_density', data.document);
