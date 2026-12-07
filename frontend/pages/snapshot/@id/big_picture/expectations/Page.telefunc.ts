import { AccessDeniedReason } from '#/lib/AccessDeniedReason';
import {
  AbortError,
  ErrorDetails,
  errorToProblemDetails,
  ForbiddenError,
} from '#/lib/ProblemDetails';
import {
  ExpectationsData,
  ExpectationsOutput,
  isExpectationsData,
  isExpectationsOutput,
  OptionalReviewData,
} from '#/lib/ReviewResponse';
import { TelefuncContext } from '#/lib/TelefuncContext';
import { getExpectationByIndex, isEnabled } from '#/lib/WritingTask';
import { doChat, reviewData } from '#/server/data/chat';
import {
  findSnapshotById,
  updateSnapshotReviewsById,
} from '#/server/data/mongo';
import { getContext } from 'telefunc';

async function getExpectation(id: string, index: number, signal: AbortSignal) {
  const snapshot = await findSnapshotById(id);
  if (!isEnabled(snapshot.task, 'expectations')) {
    throw new ForbiddenError(
      `Expectation analysis is not enabled for this writing task.`
    );
  }
  if (!snapshot.tool_config.includes('expectations')) {
    throw new ForbiddenError(
      `Expectation analysis is not configured for this snapshot.`
    );
  }
  const target = getExpectationByIndex(snapshot.task, index);
  if (!target) {
    throw new ReferenceError(`No expectation found at index ${index}.`);
  }
  const analysisData = snapshot.analyses
    .filter((data) => isExpectationsData(data))
    .find(({ expectation }) => expectation === target.name);
  if (analysisData) {
    return analysisData;
  }
  const chat = await doChat<ExpectationsOutput>(
    'expectations',
    {
      ...reviewData({
        segmented: snapshot.segmented,
        writing_task: snapshot.task ?? null,
      }),
      expectation: target.name,
      description: target.description ?? '',
    },
    signal,
    true,
    true
  );
  if (signal.aborted) {
    throw new AbortError();
  }
  const { response: chat_response, finished: datetime } = chat;
  if (!chat_response)
    throw new Error(
      `NULL chat response for expectation ${index}: ${target.name}`
    );
  if (!isExpectationsOutput(chat_response)) {
    throw new Error(`Malformed results for ${index}: ${target.name}`, {
      cause: chat_response,
    });
  }
  const data: ExpectationsData = {
    tool: 'expectations',
    datetime,
    expectation: target.name,
    response: chat_response,
  };
  await updateSnapshotReviewsById(id, data);
  return data;
}

export const onExpectation = async (
  id: string,
  index: number
): Promise<
  | { input?: string; analysis: OptionalReviewData<ExpectationsData> }
  | { error: ErrorDetails }
> => {
  const { settings, onClose } = getContext<TelefuncContext>();
  const controller = new AbortController();
  onClose(() => {
    controller.abort();
  });
  try {
    if (!settings?.expectations) {
      throw new ForbiddenError(AccessDeniedReason.SERVER_DENY);
    }
    const analysis = await getExpectation(id, index, controller.signal);
    return {
      analysis,
    };
  } catch (error) {
    return {
      error: errorToProblemDetails(error, id, {
        tool: 'expectations',
        phase: 'snapshot',
        expectationIndex: index,
      }),
    };
  }
};
