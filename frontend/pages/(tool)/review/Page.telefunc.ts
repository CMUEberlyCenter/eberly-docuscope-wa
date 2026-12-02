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

export type ReviewData = ReviewInput & { ltik?: string };

export async function onReview<T extends Analysis>(
  tool: ReviewPrompt,
  { document, writing_task, ltik }: ReviewData
): Promise<{ input: string; analysis: T } | { error: ErrorDetails }> {
  if (!tool || !BasicReviewPrompts.includes(tool)) {
    console.error(`Invalid tool provided: ${tool}`);
    throw Abort();
  }
  const { settings, onClose, session, acceptLanguage, provider } =
    getContext<TelefuncContext>();
  if (!settings?.[tool]) {
    console.error(`Tool ${tool} is not enabled in settings.`);
    throw Abort();
  }
  const controller = new AbortController();
  onClose(() => {
    console.log(`Aborting ${tool} request due to client disconnect.`);
    controller.abort();
  });
  try {
    if (!ltik) {
      throw new ForbiddenError(
        'User not authenticated. No LTI token provided.'
      );
    }
    const launchContext = await provider?.getLaunchContext(ltik);
    if (!launchContext) {
      throw new ForbiddenError('User not authenticated.');
    }
    return await processReview<T>(
      tool,
      { document, writing_task },
      {
        session,
        acceptLanguage,
        signal: controller.signal,
        getUserId: () => launchContext?.idToken.user.id ?? '',
        log: (...args) => console.log(...args),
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
  document: string,
  ltik?: string
): Promise<
  { input?: string; analysis: OnTopicReviewData } | { error: ErrorDetails }
> => {
  const { settings, onClose, session, acceptLanguage, provider } =
    getContext<TelefuncContext>();
  if (!settings?.[tool]) {
    throw Abort();
  }
  const controller = new AbortController();
  onClose(() => {
    controller.abort();
  });
  try {
    if (!ltik) {
      throw new ForbiddenError(
        'User not authenticated. No LTI token provided.'
      );
    }
    const launchContext = await provider?.getLaunchContext(ltik);
    if (!launchContext) {
      throw new ForbiddenError('User not authenticated.');
    }
    return await processOnTopicReview(tool, document, {
      session,
      acceptLanguage,
      signal: controller.signal,
    });
  } catch (error) {
    return {
      error: errorToProblemDetails(error, ltik, {
        tool,
        phase: 'myprose',
      }),
    };
  }
};
