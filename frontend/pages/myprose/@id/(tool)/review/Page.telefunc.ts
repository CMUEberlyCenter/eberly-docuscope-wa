import { ForbiddenError } from '#lib/ProblemDetails';
import type { Analysis, ReviewPrompt } from '#lib/ReviewResponse';
import type { TelefuncContext } from '#lib/TelefuncContext';
import type { ReviewInput } from '#server/data/review';
import { runOnTopicReview, runReview } from '#server/telefuncReview';

export type ReviewData = ReviewInput;

function authorizeSignedInReview({ auth }: TelefuncContext) {
  if (!auth?.user) {
    throw new ForbiddenError('User not authenticated.');
  }
  return () => auth.user.email ?? '';
}

export async function onReview<T extends Analysis>(
  tool: ReviewPrompt,
  { document, writing_task }: ReviewData
) {
  return runReview<T>(
    tool,
    { document, writing_task },
    authorizeSignedInReview
  );
}

export const onOnTopic = async (
  tool: 'term_matrix' | 'sentence_density',
  document: string
) => runOnTopicReview(tool, document, authorizeSignedInReview);
