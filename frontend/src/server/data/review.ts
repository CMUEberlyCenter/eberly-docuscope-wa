import { AccessDeniedReason } from '#/lib/AccessDeniedReason.ts';
import {
  AbortError,
  BadRequestError,
  ForbiddenError,
  GatewayError,
} from '#/lib/ProblemDetails.ts';
import type {
  Analysis,
  OnTopicReviewData,
  ReviewPrompt,
  ReviewResponse,
} from '#/lib/ReviewResponse.ts';
import type { TelefuncContext } from '#/lib/TelefuncContext.ts';
import { equivalentWritingTasks, isEnabled } from '#/lib/WritingTask.ts';
import { countPrompt } from '#/server/prometheus.ts';
import { logger } from '../logger';
import { doChat, reviewData } from './chat';
import { findWritingTaskById, insertLog } from './mongo';
import { doOnTopic } from './ontopic';
import { segmentText } from './segmentText';

export type ReviewInput = {
  document: string;
  writing_task?: string;
};

type ReviewProcessingContext = Pick<
  TelefuncContext,
  'session' | 'acceptLanguage'
> & {
  signal: AbortSignal;
};

/** Keep segmentation and cached analyses in sync with the submitted document. */
async function prepareSessionDocument(
  document: string,
  { session, acceptLanguage }: ReviewProcessingContext,
  tool: ReviewPrompt | 'term_matrix' | 'sentence_density'
) {
  if (session && document && document !== session.document) {
    logger.debug(`Document changed, resetting session analysis.`);
    session.segmented = undefined;
    session.document = document;
    session.analysis = [];
  }
  if (session && !session.segmented) {
    const segmented = await segmentText(document, acceptLanguage);
    if (segmented.trim() === '') {
      throw new BadRequestError('Unable to segment document!');
    }
    logger.debug(`Segmented document for ${tool}:`);
    session.segmented = segmented;
  }
}

/** Process an authenticated review using the route's logging identity. */
export async function processReview<T extends Analysis>(
  tool: ReviewPrompt,
  { document, writing_task }: ReviewInput,
  context: ReviewProcessingContext & { getUserId: () => string }
): Promise<{ input: string; analysis: T }> {
  const { session, signal, getUserId } = context;
  if (!document || document.trim() === '') {
    throw new BadRequestError('Empty document!');
  }
  const task =
    session?.writing_task?.info.id === writing_task
      ? session?.writing_task
      : writing_task
        ? await findWritingTaskById(writing_task)
        : undefined;
  if (task && !isEnabled(task, tool)) {
    throw new ForbiddenError(AccessDeniedReason.WRITING_TASK_DENY);
  }
  if (session && task && !equivalentWritingTasks(session?.writing_task, task)) {
    logger.debug(
      `Updating session writing task to ${task.info.id}, resetting analysis.`
    );
    session.writing_task = task;
    session.analysis = [];
  }
  await prepareSessionDocument(document, context, tool);
  const cached = session?.analysis
    ?.filter((a): a is T => a.tool === tool)
    .at(0);
  if (cached) {
    logger.debug(`Returning cached analysis for ${tool}.`);
    return { input: session?.segmented ?? '', analysis: cached };
  }
  logger.debug(`No cached analysis for ${tool}, performing chat request.`);
  const chat = await doChat<ReviewResponse>(
    tool,
    reviewData({
      segmented: session?.segmented,
      writing_task: task ?? null,
    }),
    signal,
    true,
    true
  );
  logger.debug(`Received chat response for ${tool}:`, chat);
  countPrompt(chat);
  if (signal.aborted) {
    throw new AbortError();
  }
  insertLog(getUserId(), chat);
  const { response: chat_response, finished: datetime } = chat;
  if (!chat_response) {
    throw new GatewayError(`NULL chat response for ${tool}`);
  }
  if (typeof chat_response === 'string') {
    throw new GatewayError(chat_response); // if string, throw as error
  }
  const analysis: T = {
    tool,
    datetime,
    response: chat_response,
  } as T;
  if (session) {
    logger.debug(`Storing analysis for ${tool} in session.`);
    session.analysis = [...(session.analysis ?? []), analysis];
  }
  return { input: session?.segmented ?? '', analysis };
}

/** Process either on-topic tool using their shared session cache. */
export async function processOnTopicReview(
  tool: 'term_matrix' | 'sentence_density',
  document: string,
  context: ReviewProcessingContext
): Promise<{ analysis: OnTopicReviewData }> {
  const { session, acceptLanguage, signal } = context;
  if (!document || document.trim() === '') {
    throw new BadRequestError('Empty document!');
  }
  await prepareSessionDocument(document, context, tool);
  const cached = session?.analysis?.find((a) => a.tool === 'ontopic');
  if (cached) {
    return { analysis: cached as OnTopicReviewData };
  }
  const data = await doOnTopic(document, acceptLanguage, signal);
  if (signal.aborted) {
    throw new AbortError();
  }
  if (!data) {
    throw new GatewayError(`NULL chat response for ${tool}`);
  }
  if (session) {
    session.analysis = [...(session.analysis ?? []), data];
  }
  return { analysis: data };
}
