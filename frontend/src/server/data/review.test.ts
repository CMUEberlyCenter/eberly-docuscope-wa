import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { SessionData } from 'express-session';
import type { ReviewPrompt } from '#/lib/ReviewResponse.ts';
import type { WritingTask } from '#/lib/WritingTask.ts';
import * as lti from '#pages/(tool)/review/Page.telefunc.ts';
import * as authenticated from '#pages/myprose/@id/(tool)/review/Page.telefunc.ts';

const mocks = vi.hoisted(() => ({
  context: {} as Record<string, unknown>,
  close: undefined as (() => void) | undefined,
  launch: vi.fn(),
  chat: vi.fn(),
  reviewData: vi.fn((data: unknown) => data),
  findTask: vi.fn(),
  insertLog: vi.fn(),
  onTopic: vi.fn(),
  segment: vi.fn(),
  countPrompt: vi.fn(),
}));

vi.mock('telefunc', () => ({
  getContext: () => mocks.context,
  Abort: () => new Error('Telefunc abort'),
}));
vi.mock('#/server/data/chat.ts', () => ({
  doChat: mocks.chat,
  reviewData: mocks.reviewData,
}));
vi.mock('#/server/data/mongo.ts', () => ({
  findWritingTaskById: mocks.findTask,
  insertLog: mocks.insertLog,
}));
vi.mock('#/server/data/ontopic.ts', () => ({ doOnTopic: mocks.onTopic }));
vi.mock('#/server/data/segmentText.ts', () => ({ segmentText: mocks.segment }));
vi.mock('#/server/prometheus.ts', () => ({ countPrompt: mocks.countPrompt }));

const document = '<p>Draft</p>';
const segmented = '<p id="p1"><span id="s1">Draft</span></p>';
const chat = { response: [], finished: new Date('2026-12-02T12:00:00Z') };
const onTopicData = { tool: 'ontopic', response: { html: segmented } };
let session: SessionData;

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  session = {};
  mocks.close = undefined;
  mocks.context = {
    settings: { logical_flow: true, term_matrix: true, sentence_density: true },
    session,
    acceptLanguage: 'en',
    auth: { user: { email: 'user@example.com' } },
    provider: { getLaunchContext: mocks.launch },
    onClose: (callback: () => void) => {
      mocks.close = callback;
    },
  };
  mocks.launch.mockResolvedValue({ idToken: { user: { id: 'lti-user' } } });
  mocks.segment.mockResolvedValue(segmented);
  mocks.chat.mockResolvedValue(chat);
  mocks.onTopic.mockResolvedValue(onTopicData);
  mocks.reviewData.mockImplementation((data) => data);
});

afterEach(() => vi.restoreAllMocks());

describe.each([
  { name: 'LTI', handlers: lti, userId: 'lti-user', instance: 'token' },
  {
    name: 'authenticated',
    handlers: authenticated,
    userId: 'user@example.com',
    instance: undefined,
  },
])('$name review pipeline', ({ name, handlers, userId, instance }) => {
  const review = (
    text = document,
    writing_task?: string,
    tool: ReviewPrompt = 'logical_flow'
  ) => handlers.onReview(tool, { document: text, writing_task, ltik: 'token' });
  const onTopic = (
    tool: 'term_matrix' | 'sentence_density' = 'term_matrix',
    text = document
  ) => handlers.onOnTopic(tool, text, 'token');

  test('segments, requests, logs, and caches a review with the route identity', async () => {
    const result = await review();
    expect(result).toEqual({
      input: segmented,
      analysis: { tool: 'logical_flow', datetime: chat.finished, response: [] },
    });
    expect(mocks.segment).toHaveBeenCalledExactlyOnceWith(document, 'en');
    expect(mocks.chat).toHaveBeenCalledExactlyOnceWith(
      'logical_flow',
      { segmented, writing_task: null },
      expect.any(AbortSignal),
      true,
      true
    );
    expect(mocks.countPrompt).toHaveBeenCalledExactlyOnceWith(chat);
    expect(mocks.insertLog).toHaveBeenCalledExactlyOnceWith(userId, chat);
    expect(session.document).toBe(document);
    expect(session.segmented).toBe(segmented);
    expect(session.analysis).toEqual(['analysis' in result && result.analysis]);
    expect(await review()).toEqual(result);
    expect(mocks.chat).toHaveBeenCalledTimes(1);
    expect(mocks.segment).toHaveBeenCalledTimes(1);
    expect(mocks.insertLog).toHaveBeenCalledTimes(1);
  });

  test('invalidates segmentation and all cached analyses when the document changes', async () => {
    await review();
    await onTopic();
    mocks.segment.mockResolvedValue('<p>Changed</p>');
    await review('<p>New draft</p>');
    expect(mocks.segment).toHaveBeenCalledTimes(2);
    expect(mocks.chat).toHaveBeenCalledTimes(2);
    expect(session.analysis).toHaveLength(1);
    expect(session.analysis?.[0].tool).toBe('logical_flow');
    expect(session.segmented).toBe('<p>Changed</p>');
  });

  test('rejects empty input before task lookup or segmentation', async () => {
    expect(await review('  ', 'task')).toMatchObject({
      error: {
        status: 400,
        detail: 'Empty document!',
        tool: 'logical_flow',
        phase: 'myprose',
      },
    });
    expect(mocks.findTask).not.toHaveBeenCalled();
    expect(mocks.segment).not.toHaveBeenCalled();
    expect(mocks.chat).not.toHaveBeenCalled();
  });

  test('rejects a task-disabled tool before updating session data', async () => {
    mocks.findTask.mockResolvedValue({
      info: { id: 'disabled', review_tools: [] },
    });
    expect(await review(document, 'disabled')).toMatchObject({
      error: { status: 403 },
    });
    expect(session).toEqual({});
    expect(mocks.chat).not.toHaveBeenCalled();
  });

  test('invalidates cached analysis on a task change but reuses segmentation', async () => {
    await review();
    const task = {
      info: {
        id: 'new-task',
        review_tools: [{ tool: 'logical_flow', enabled: true }],
      },
    } as WritingTask;
    mocks.findTask.mockResolvedValue(task);
    await review(document, 'new-task');
    expect(session.writing_task).toBe(task);
    expect(session.analysis).toHaveLength(1);
    expect(mocks.chat).toHaveBeenCalledTimes(2);
    expect(mocks.segment).toHaveBeenCalledTimes(1);
    expect(mocks.reviewData).toHaveBeenLastCalledWith({
      segmented,
      writing_task: task,
    });
  });

  test('rejects failed segmentation without requesting a review', async () => {
    mocks.segment.mockResolvedValue(' ');
    expect(await review()).toMatchObject({
      error: { status: 400, detail: 'Unable to segment document!' },
    });
    expect(mocks.chat).not.toHaveBeenCalled();
  });

  test.each([null, 'Upstream failure'])(
    'preserves error conversion for an invalid chat response (%s)',
    async (response) => {
      mocks.chat.mockResolvedValue({ ...chat, response });
      expect(await review()).toMatchObject({
        error: {
          status: 502,
          detail: response ?? 'NULL chat response for logical_flow',
        },
      });
      expect(mocks.countPrompt).toHaveBeenCalledTimes(1);
      expect(mocks.insertLog).toHaveBeenCalledTimes(1);
      expect(session.analysis).toEqual([]);
    }
  );

  test('cancels on disconnect before storing or logging a chat result', async () => {
    mocks.chat.mockImplementation(async (_tool, _data, signal: AbortSignal) => {
      mocks.close?.();
      expect(signal.aborted).toBe(true);
      return chat;
    });
    expect(await review()).toMatchObject({ error: { status: 499 } });
    expect(mocks.countPrompt).toHaveBeenCalledTimes(1);
    expect(mocks.insertLog).not.toHaveBeenCalled();
    expect(session.analysis).toEqual([]);
  });

  test('denies unauthenticated requests before processing input', async () => {
    mocks.context.auth = undefined;
    mocks.launch.mockResolvedValue(null);
    expect(await review()).toMatchObject({
      error: { status: 403, detail: 'User not authenticated.' },
    });
    expect(await onTopic()).toMatchObject({ error: { status: 403, instance } });
    expect(mocks.segment).not.toHaveBeenCalled();
    expect(mocks.chat).not.toHaveBeenCalled();
    expect(mocks.onTopic).not.toHaveBeenCalled();
  });

  test('aborts disabled tools outside problem-details handling', async () => {
    mocks.context.settings = {};
    await expect(review()).rejects.toThrow('Telefunc abort');
    await expect(onTopic()).rejects.toThrow('Telefunc abort');
    expect(mocks.close).toBeUndefined();
    expect(mocks.launch).not.toHaveBeenCalled();
  });

  test('aborts invalid review tools before accessing authentication', async () => {
    await expect(
      review(document, undefined, 'invalid' as ReviewPrompt)
    ).rejects.toThrow('Telefunc abort');
    expect(mocks.launch).not.toHaveBeenCalled();
    expect(mocks.close).toBeUndefined();
  });

  test('shares cached on-topic data across both on-topic tools', async () => {
    expect(await onTopic()).toEqual({ analysis: onTopicData });
    expect(await onTopic('sentence_density')).toEqual({
      analysis: onTopicData,
    });
    expect(mocks.onTopic).toHaveBeenCalledExactlyOnceWith(
      document,
      'en',
      expect.any(AbortSignal)
    );
    expect(mocks.segment).toHaveBeenCalledTimes(1);
    expect(session.analysis).toEqual([onTopicData]);
    expect(mocks.insertLog).not.toHaveBeenCalled();
    expect(mocks.countPrompt).not.toHaveBeenCalled();
  });

  test('preserves on-topic error metadata and does not cache empty results', async () => {
    mocks.onTopic.mockResolvedValue(null);
    expect(await onTopic()).toMatchObject({
      error: {
        status: 502,
        detail: 'NULL chat response for term_matrix',
        instance,
      },
    });
    expect(session.analysis).toEqual([]);
  });

  test('cancels on-topic processing on disconnect without caching the result', async () => {
    mocks.onTopic.mockImplementation(
      async (_document, _language, signal: AbortSignal) => {
        mocks.close?.();
        expect(signal.aborted).toBe(true);
        return onTopicData;
      }
    );
    expect(await onTopic()).toMatchObject({ error: { status: 499, instance } });
    expect(session.analysis).toEqual([]);
  });

  test('preserves processing without a session', async () => {
    mocks.context.session = undefined;
    expect(await review()).toMatchObject({
      input: '',
      analysis: { tool: 'logical_flow' },
    });
    expect(await onTopic()).toEqual({ analysis: onTopicData });
    expect(mocks.segment).not.toHaveBeenCalled();
  });

  if (name === 'LTI') {
    test('preserves the missing-token error for both entry points', async () => {
      expect(await lti.onReview('logical_flow', { document })).toMatchObject({
        error: {
          status: 403,
          detail: 'User not authenticated. No LTI token provided.',
        },
      });
      expect(await lti.onOnTopic('term_matrix', document)).toMatchObject({
        error: {
          status: 403,
          detail: 'User not authenticated. No LTI token provided.',
        },
      });
      expect(mocks.launch).not.toHaveBeenCalled();
    });
  }
});
