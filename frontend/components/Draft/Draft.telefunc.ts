import { resolveLanguageCode } from '#lib/languageCode';
import {
  badRequest,
  ChatStopError,
  errorToProblemDetails,
  ForbiddenError,
} from '#lib/ProblemDetails';
import { type NotesRequest } from '#lib/Requests';
import { type TelefuncContext } from '#lib/TelefuncContext';
import { anthropic, ErrorMessage } from '#server/data/chat';
import { findPromptById, insertLog } from '#server/data/mongo';
import { logger } from '#server/logger';
import { grade, isStudent, isTestUser } from '#server/model/lti';
import { type NotesPrompt } from '#server/model/prompt';
import { ANTHROPIC_MAX_TOKENS, ANTHROPIC_MODEL } from '#server/settings';
import format from 'string-format';
import { Abort, getContext } from 'telefunc';

async function convertNotes(key: NotesPrompt, data: NotesRequest) {
  const started = new Date(); // performance tracking: record the start time of the conversion process.
  const { notes, user_lang, ltik } = data;
  let score = 0;
  const {
    acceptLanguage,
    auth,
    settings,
    onClose,
    sessionId,
    provider,
    // session,
  } = getContext<TelefuncContext>();
  if (
    (key === 'notes_to_bullets' && !settings?.notes2bullets) ||
    (key === 'notes_to_prose' && !settings?.notes2prose)
  ) {
    throw Abort();
  }
  if (!auth?.user && !ltik) {
    return {
      error: errorToProblemDetails(
        new ForbiddenError('User not authenticated.'),
        'unauthorized',
        {
          tool: 'draft',
          phase: 'myprose',
        }
      ),
    };
  }
  if (!notes || notes.trim() === '') {
    return { error: badRequest('No text provided.', 'empty_input') };
  }
  const language = user_lang
    ? resolveLanguageCode(user_lang)
    : (acceptLanguage?.split(',')[0] ?? 'en');
  const wordCount = [
    ...new Intl.Segmenter(language, { granularity: 'word' }).segment(notes),
  ].filter(
    (segment) => segment.isWordLike || segment.segment.match(/\w+/)
  ).length;
  const limit = settings.select_word_limit;
  if (wordCount > limit) {
    return {
      error: badRequest(
        'Submitted input exceeds the maximum word count.',
        'word_count_exceeded',
        { count: wordCount, limit }
      ),
    };
  }
  const launchContext =
    ltik && provider ? await provider.getLaunchContext(ltik) : undefined;
  try {
    const template = await findPromptById(key);
    if (!template) {
      throw new ReferenceError(`Prompt template '${key}' not found.`);
    }
    const { prompt, role } = template;
    if (!prompt) {
      throw new Error(`Malformed prompt for '${key}'.`, { cause: template });
    }
    if (/<\/?notes/.test(data.notes)) {
      console.error(
        'Invalid notes format detected in content, attempt to jailbreak:',
        data.notes
      );
      throw new Error('Invalid notes format', { cause: data.notes });
    }
    const content = format(prompt, data);
    const controller = new AbortController();
    onClose(() => controller.abort());
    const chat = await anthropic.messages.create(
      {
        max_tokens: ANTHROPIC_MAX_TOKENS,
        model: ANTHROPIC_MODEL,
        system: [
          {
            type: 'text',
            text:
              role ??
              'You are a writing assistant for students engaged in a writing assignment.',
          },
        ],
        messages: [
          {
            role: 'user',
            content,
          },
        ],
      },
      { signal: controller.signal }
    );
    if (chat.type !== 'message') {
      throw new Error((chat as unknown as ErrorMessage).error.message, {
        cause: chat,
      });
    }
    if (chat.stop_reason) {
      switch (chat.stop_reason) {
        case 'max_tokens':
          throw new ChatStopError('Token limit exceeded.', { cause: chat });
        case 'tool_use':
          throw new ChatStopError('No tool_use handler.', { cause: chat }); // TODO when implementing tools (eg) json formatting.
        case 'stop_sequence':
          throw new ChatStopError('No stop_sequence handler.', { cause: chat }); // Currently unused
        case 'end_turn':
          break;
        case 'refusal':
          throw new ChatStopError('The model refused to answer.', {
            cause: chat,
          });
        case 'pause_turn':
          break;
        default:
          logger.warn(`Unhandled stop reason: ${chat.stop_reason}`, {
            cause: chat,
          });
      }
    }
    const result = chat.content.at(0);
    if (result?.type === 'text') {
      const finished = new Date();
      insertLog(launchContext?.idToken.user.id ?? sessionId ?? 'index.html', {
        finished,
        key,
        delta_ms: finished.getTime() - started.getTime(),
        model: chat.model,
        usage: chat.usage,
      });
      score = 1.0; // Set the score to 1 if the conversion is successful.
      return { result: result.text };
    } else {
      throw new Error('Unexpected response format from the model.', {
        cause: chat,
      });
    }
  } catch (error) {
    logger.error('Error in convertNotes:', error);
    return { error: errorToProblemDetails(error) };
  } finally {
    // only attempt to grade if the user is a student and both gradeService and token are available.
    if (launchContext && isStudent(launchContext.idToken)) {
      if (isTestUser(launchContext.idToken)) {
        logger.info(`Test user grading in draft mode with score: ${score}`);
      }
      try {
        const gradeResult = await grade(launchContext, score); // Attempt to grade regardless of success or failure.
        logger.info('Grading result:', gradeResult);
      } catch (error) {
        logger.error('Error in grading:', error);
      }
    }
  }
}

/**
 * Converts notes to prose.
 * @param data - User input.
 * @returns A promise resolving to the converted prose or an error.
 */
export const onNotesToProse = (data: NotesRequest) =>
  convertNotes('notes_to_prose', data);
/**
 * Converts notes to bullet points.
 * @param data - User input.
 * @returns A promise resolving to the converted bullet points or an error.
 */
export const onNotesToBullets = (data: NotesRequest) =>
  convertNotes('notes_to_bullets', data);
