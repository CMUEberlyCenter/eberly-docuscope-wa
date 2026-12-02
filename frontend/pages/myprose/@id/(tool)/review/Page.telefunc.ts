import {
  ErrorDetails,
  errorToProblemDetails,
  ForbiddenError,
} from '#/lib/ProblemDetails.ts';
import {
  Analysis,
  BasicReviewPrompts,
  OnTopicReviewData,
  ReviewPrompt,
} from '#/lib/ReviewResponse.ts';
import { TelefuncContext } from '#/lib/TelefuncContext.ts';
import {
  processReview,
  processOnTopicReview,
  type ReviewInput,
} from '#/server/data/review.ts';
import { Abort, getContext } from 'telefunc';

export type ReviewData = ReviewInput;

export async function onReview<T extends Analysis>(
  tool: ReviewPrompt,
  { document, writing_task }: ReviewData
): Promise<{ input: string; analysis: T } | { error: ErrorDetails }> {
  if (!tool || !BasicReviewPrompts.includes(tool)) {
    console.error(`Invalid tool provided: ${tool}`);
    throw Abort();
  }
  const { settings, onClose, session, acceptLanguage, auth } =
    getContext<TelefuncContext>();
  if (!settings?.[tool]) {
    console.error(`Tool ${tool} is not enabled in settings.`);
    throw Abort();
  }
  const controller = new AbortController();
  onClose(() => {
    controller.abort();
  });
  try {
    if (!auth?.user) {
      throw new ForbiddenError('User not authenticated.');
    }
    return await processReview<T>(
      tool,
      { document, writing_task },
      {
        session,
        acceptLanguage,
        signal: controller.signal,
        getUserId: () => auth.user.email ?? '',
      }
    );
  } catch (error) {
    console.error(`Error in onReview for tool ${tool}:`, error);
    return {
      error: errorToProblemDetails(error, undefined, {
        tool,
        phase: 'myprose',
      }),
    };
  }
}

export const onOnTopic = async (
  tool: 'term_matrix' | 'sentence_density',
  document: string
): Promise<
  { input?: string; analysis: OnTopicReviewData } | { error: ErrorDetails }
> => {
  const { settings, onClose, session, acceptLanguage, auth } =
    getContext<TelefuncContext>();
  if (!settings?.[tool]) {
    throw Abort();
  }
  const controller = new AbortController();
  onClose(() => {
    controller.abort();
  });
  try {
    if (!auth?.user) {
      throw new ForbiddenError('User not authenticated.');
    }
    return await processOnTopicReview(tool, document, {
      session,
      acceptLanguage,
      signal: controller.signal,
    });
  } catch (error) {
    return {
      error: errorToProblemDetails(error, undefined, {
        tool,
        phase: 'myprose',
      }),
    };
  }
};
