import { AccessDeniedReason } from '#/lib/AccessDeniedReason.ts';
import {
  AbortError,
  BadRequestError,
  ErrorDetails,
  errorToProblemDetails,
  ForbiddenError,
  GatewayError,
} from '#/lib/ProblemDetails.ts';
import {
  Analysis,
  BasicReviewPrompts,
  OnTopicReviewData,
  ReviewPrompt,
  ReviewResponse,
} from '#/lib/ReviewResponse.ts';
import { TelefuncContext } from '#/lib/TelefuncContext.ts';
import { equivalentWritingTasks, isEnabled } from '#/lib/WritingTask.ts';
import { doChat, reviewData } from '#/server/data/chat.ts';
import { findWritingTaskById, insertLog } from '#/server/data/mongo.ts';
import { doOnTopic } from '#/server/data/ontopic.ts';
import { segmentText } from '#/server/data/segmentText.ts';
import { countPrompt } from '#/server/prometheus.ts';
import { Abort, getContext } from 'telefunc';

export type ReviewData = {
  document: string;
  writing_task?: string;
  ltik?: string;
};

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
    if (
      session &&
      task &&
      !equivalentWritingTasks(session?.writing_task, task)
    ) {
      console.log(
        `Updating session writing task to ${task.info.id}, resetting analysis.`
      );
      session.writing_task = task;
      session.analysis = [];
    }
    if (session && document && document !== session.document) {
      console.log(`Document changed, resetting session analysis.`);
      session.segmented = undefined;
      session.document = document;
      session.analysis = [];
    }
    if (session && !session.segmented) {
      const segmented = await segmentText(document, acceptLanguage);
      if (segmented.trim() === '') {
        throw new BadRequestError('Unable to segment document!');
      }
      console.log(`Segmented document for ${tool}:`);
      session.segmented = segmented;
    }
    const cached = session?.analysis
      ?.filter((a): a is T => a.tool === tool)
      .at(0);
    if (cached) {
      console.log(`Returning cached analysis for ${tool}.`);
      return { input: session?.segmented ?? '', analysis: cached };
    }
    console.log(`No cached analysis for ${tool}, performing chat request.`);
    const chat = await doChat<ReviewResponse>(
      tool,
      reviewData({
        segmented: session?.segmented,
        writing_task: task ?? null,
      }),
      controller.signal,
      true,
      true
    );
    console.log(`Received chat response for ${tool}:`, chat);
    countPrompt(chat);
    if (controller.signal.aborted) {
      throw new AbortError();
    }
    insertLog(launchContext?.idToken.user.id ?? '', chat);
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
      console.log(`Storing analysis for ${tool} in session.`);
      session.analysis = [...(session.analysis ?? []), analysis];
    }
    return { input: session?.segmented ?? '', analysis };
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
    if (!document || document.trim() === '') {
      throw new BadRequestError('Empty document!');
    }
    if (session && document && document !== session.document) {
      session.segmented = undefined;
      session.document = document;
      session.analysis = [];
    }
    if (session && !session.segmented) {
      const segmented = await segmentText(document, acceptLanguage);
      if (segmented.trim() === '') {
        throw new BadRequestError('Unable to segment document!');
      }
      session.segmented = segmented;
    }
    const cached = session?.analysis?.find((a) => a.tool === 'ontopic');
    if (cached) {
      return { analysis: cached as OnTopicReviewData };
    }
    const data = await doOnTopic(document, acceptLanguage, controller.signal);
    if (controller.signal.aborted) {
      throw new AbortError();
    }
    if (!data) {
      throw new GatewayError(`NULL chat response for ${tool}`);
    }
    if (session) {
      session.analysis = [...(session.analysis ?? []), data];
    }
    return { analysis: data };
  } catch (error) {
    return {
      error: errorToProblemDetails(error, ltik, {
        tool,
        phase: 'myprose',
      }),
    };
  }
};
