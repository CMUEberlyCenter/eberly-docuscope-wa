import { AccessDeniedReason } from '#/lib/AccessDeniedReason';
import { onAnalysis } from '#/server/telefuncSnapshot';
import {
  ErrorDetails,
  errorToProblemDetails,
  ForbiddenError,
} from '#lib/ProblemDetails';
import { OptionalReviewData, ParagraphClarityData } from '#lib/ReviewResponse';
import { TelefuncContext } from '#lib/TelefuncContext';
import { getContext } from 'telefunc';

const handler = onAnalysis<ParagraphClarityData>('paragraph_clarity');

export const onParagraphClarity = async (
  id: string
): Promise<
  | { analysis: OptionalReviewData<ParagraphClarityData> }
  | { error: ErrorDetails }
> => {
  const { onClose, settings } = getContext<TelefuncContext>();
  const controller = new AbortController();
  onClose(() => {
    controller.abort();
  });
  try {
    if (!settings?.paragraph_clarity) {
      throw new ForbiddenError(AccessDeniedReason.SERVER_DENY);
    }
    const analysis = await handler(id, controller.signal);
    return {
      analysis,
    };
  } catch (error) {
    return {
      error: errorToProblemDetails(error, id, {
        tool: 'paragraph_clarity',
        phase: 'snapshot',
      }),
    };
  }
};
