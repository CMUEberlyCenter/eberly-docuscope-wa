import { errorToProblemDetails } from '#lib/ProblemDetails';
import {
  BasicReviewPrompts,
  type Analysis,
  type ReviewPrompt,
} from '#lib/ReviewResponse';
import type { TelefuncContext } from '#lib/TelefuncContext';
import { Abort, getContext } from 'telefunc';
import {
  processOnTopicReview,
  processReview,
  type ReviewInput,
} from './data/review';
import { logger } from './logger';

export type AuthorizeReview = (
  context: TelefuncContext
) => (() => string) | Promise<() => string>;

function reviewSignal(
  onClose: ReturnType<typeof getContext<TelefuncContext>>['onClose'],
  onAbort?: () => void
) {
  const controller = new AbortController();
  onClose(() => {
    onAbort?.();
    controller.abort();
  });
  return controller.signal;
}

export async function runReview<T extends Analysis>(
  tool: ReviewPrompt,
  input: ReviewInput,
  authorize: AuthorizeReview
) {
  if (!tool || !BasicReviewPrompts.includes(tool)) {
    logger.error(`Invalid tool provided: ${tool}`);
    throw Abort();
  }
  const context = getContext<TelefuncContext>();
  if (!context.settings?.[tool]) {
    logger.error(`Tool ${tool} is not enabled in settings.`);
    throw Abort();
  }
  const signal = reviewSignal(context.onClose, () =>
    logger.debug(`Aborting ${tool} request due to client disconnect.`)
  );
  try {
    const getUserId = await authorize(context);
    return await processReview<T>(tool, input, {
      session: context.session,
      acceptLanguage: context.acceptLanguage,
      signal,
      getUserId,
    });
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

export async function runOnTopicReview(
  tool: 'term_matrix' | 'sentence_density',
  document: string,
  authorize: AuthorizeReview,
  errorInstance?: string
) {
  const context = getContext<TelefuncContext>();
  if (!context.settings?.[tool]) {
    throw Abort();
  }
  const signal = reviewSignal(context.onClose);
  try {
    await authorize(context);
    return await processOnTopicReview(tool, document, {
      session: context.session,
      acceptLanguage: context.acceptLanguage,
      signal,
    });
  } catch (error) {
    return {
      error: errorToProblemDetails(error, errorInstance, {
        tool,
        phase: 'myprose',
      }),
    };
  }
}
