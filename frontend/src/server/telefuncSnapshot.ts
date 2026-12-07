import { AccessDeniedReason } from '#/lib/AccessDeniedReason';
import { userLanguage } from '#lib/languageCode';
import { ForbiddenError, GatewayError } from '#lib/ProblemDetails';
import {
  Analysis,
  OnTopicReviewData,
  OptionalReviewData,
  ReviewPrompt,
  ReviewResponse,
  ReviewTool,
} from '#lib/ReviewResponse';
import { isEnabled } from '#lib/WritingTask';
import { doChat, reviewData } from './data/chat';
import { findSnapshotById, updateSnapshotReviewsById } from './data/mongo';
import { doOnTopic } from './data/ontopic';

function getAnalysis<T extends Analysis>(
  analyses: Analysis[] | undefined,
  tool: ReviewTool
): OptionalReviewData<T> {
  return analyses?.find((a) => a.tool === tool) as OptionalReviewData<T>;
}

/**
 * Creates a function that handles a specific review analysis.
 * @param tool the review tool id.
 * @returns A function that takes a snapshot id and an AbortSignal, and returns the analysis data or throws an error if access is denied or if the analysis fails.
 */
export function onAnalysis<T extends Analysis>(tool: ReviewPrompt) {
  return async (id: string, signal: AbortSignal) => {
    const snapshot = await findSnapshotById(id);
    if (!isEnabled(snapshot.task, tool)) {
      throw new ForbiddenError(AccessDeniedReason.WRITING_TASK_DENY);
    }
    if (!snapshot.tool_config?.includes(tool)) {
      throw new ForbiddenError(AccessDeniedReason.SNAPSHOT_CONFIG_DENY);
    }
    const analysis = getAnalysis<T>(snapshot.analyses, tool);
    if (analysis) {
      return analysis;
    }
    const chat = await doChat<ReviewResponse>(
      tool,
      reviewData({
        segmented: snapshot.segmented,
        writing_task: snapshot.task ?? null,
      }),
      signal,
      true,
      true
    );
    if (signal.aborted) {
      throw new Error('Request aborted');
    }
    const { response: chat_response, finished: datetime } = chat;
    if (!chat_response) throw new Error(`NULL chat response for ${tool}`);
    if (typeof chat_response === 'string') {
      throw new Error(chat_response); // if string, throw as error
    }
    const data = {
      tool,
      datetime,
      response: chat_response,
    } as Analysis;
    await updateSnapshotReviewsById(id, data);

    return data as OptionalReviewData<T>;
  };
}

export async function onOnTopic(
  id: string,
  tool: ReviewTool,
  signal: AbortSignal
) {
  const snapshot = await findSnapshotById(id);
  if (!isEnabled(snapshot.task, tool)) {
    throw new ForbiddenError(AccessDeniedReason.WRITING_TASK_DENY);
  }
  if (!snapshot.tool_config.includes(tool)) {
    throw new ForbiddenError(AccessDeniedReason.SNAPSHOT_CONFIG_DENY);
  }
  const analysis = getAnalysis<OnTopicReviewData>(snapshot.analyses, 'ontopic');
  if (analysis) {
    return analysis;
  }
  // generate analysis on the fly
  const data = await doOnTopic(
    snapshot.segmented,
    userLanguage(snapshot.task),
    signal
  );
  if (signal.aborted) {
    throw new Error('Request aborted');
  }
  if (!data) {
    throw new GatewayError('No response from onTopic');
  }
  await updateSnapshotReviewsById(id, data);
  return data;
}
