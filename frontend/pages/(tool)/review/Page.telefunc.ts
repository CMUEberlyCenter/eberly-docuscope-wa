import { ForbiddenError } from '#lib/ProblemDetails';
import type { Analysis, ReviewPrompt } from '#lib/ReviewResponse';
import type { TelefuncContext } from '#lib/TelefuncContext';
import type { ReviewInput } from '#server/data/review';
import { runOnTopicReview, runReview } from '#server/telefuncReview';

export type ReviewData = ReviewInput & { ltik?: string };

async function authorizeLtiReview(
  { provider }: TelefuncContext,
  ltik?: string
) {
  if (!ltik) {
    throw new ForbiddenError('User not authenticated. No LTI token provided.');
  }
  const launchContext = await provider?.getLaunchContext(ltik);
  if (!launchContext) {
    throw new ForbiddenError('User not authenticated.');
  }
  return () => launchContext.idToken.user.id ?? '';
}

export async function onReview<T extends Analysis>(
  tool: ReviewPrompt,
  { document, writing_task, ltik }: ReviewData
) {
  return runReview<T>(
    tool,
    { document, writing_task },
    (context) => authorizeLtiReview(context, ltik),
    (...args) => console.log(...args)
  );
}

export const onOnTopic = async (
  tool: 'term_matrix' | 'sentence_density',
  document: string,
  ltik?: string
) =>
  runOnTopicReview(
    tool,
    document,
    (context) => authorizeLtiReview(context, ltik),
    ltik
  );
