import { renderHook } from "@testing-library/react";
import { useEffect } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { WritingTask } from "#/lib/WritingTask";
import {
  useReviewDocument,
  useTaggedReviewDocument,
} from "./useReviewLifecycle";

const mocks = vi.hoisted(() => ({
  document: "<p>Draft</p>" as string | null,
  task: undefined as WritingTask | undefined,
  searchOriginal: "?ltik=token" as string | null,
  dispatch: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("#components/FileUpload/FileTextContext.tsx", () => ({
  useFileText: () => [mocks.document],
}));
vi.mock("#components/WritingTaskContext/WritingTaskContext.tsx", () => ({
  useWritingTask: () => [{ task: mocks.task }],
}));
vi.mock("vike-react/usePageContext", () => ({
  usePageContext: () => ({
    urlParsed: { searchOriginal: mocks.searchOriginal },
  }),
}));
vi.mock("vike/client/router", () => ({ navigate: mocks.navigate }));
vi.mock("./ReviewContext", () => ({
  useReviewDispatch: () => mocks.dispatch,
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.document = "<p>Draft</p>";
  mocks.task = undefined;
  mocks.searchOriginal = "?ltik=token";
});

describe("useReviewDocument", () => {
  test("requests a review only when its dependencies change", () => {
    const mutate = vi.fn();
    const { rerender, unmount } = renderHook(() => useReviewDocument(mutate));
    expect(mutate).toHaveBeenCalledExactlyOnceWith({
      document: mocks.document,
      writing_task: undefined,
    });
    rerender();
    expect(mutate).toHaveBeenCalledTimes(1);
    expect(mocks.dispatch).not.toHaveBeenCalled();

    mocks.document = "<p>Updated draft</p>";
    rerender();
    expect(mocks.dispatch.mock.calls).toEqual([
      [{ type: "unset" }],
      [{ type: "remove" }],
    ]);
    expect(mutate).toHaveBeenLastCalledWith({
      document: mocks.document,
      writing_task: undefined,
    });

    mocks.task = { info: { id: "task-1" } } as WritingTask;
    rerender();
    expect(mutate).toHaveBeenLastCalledWith({
      document: mocks.document,
      writing_task: mocks.task,
    });
    mocks.searchOriginal = "?ltik=updated";
    rerender();
    expect(mutate).toHaveBeenCalledTimes(4);
    mocks.dispatch.mockClear();
    unmount();
    expect(mocks.dispatch.mock.calls).toEqual([
      [{ type: "unset" }],
      [{ type: "remove" }],
    ]);
  });

  test.each([null, ""])(
    "redirects an empty document (%s) with its query string",
    (document) => {
      mocks.document = document;
      const mutate = vi.fn();
      renderHook(() => useReviewDocument(mutate));
      expect(mutate).not.toHaveBeenCalled();
      expect(mocks.navigate).toHaveBeenCalledExactlyOnceWith("..?ltik=token");
    }
  );

  test("redirects without a query string when none is present", () => {
    mocks.document = null;
    mocks.searchOriginal = null;
    renderHook(() => useReviewDocument());
    expect(mocks.navigate).toHaveBeenCalledExactlyOnceWith("..");
  });

  test("does not clear snapshot review state when no mutation is provided", () => {
    const { unmount } = renderHook(() => useReviewDocument());
    unmount();
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(mocks.dispatch).not.toHaveBeenCalled();
  });
});

describe("useTaggedReviewDocument", () => {
  test("updates changed tagged text and ignores empty text", () => {
    const { rerender, unmount } = renderHook(
      ({ text }) => useTaggedReviewDocument(text),
      { initialProps: { text: "<p id='s1'>Tagged</p>" } }
    );
    expect(mocks.dispatch).toHaveBeenCalledExactlyOnceWith({
      type: "update",
      sentences: "<p id='s1'>Tagged</p>",
    });
    rerender({ text: "<p id='s1'>Tagged</p>" });
    expect(mocks.dispatch).toHaveBeenCalledTimes(1);
    rerender({ text: "<p>Updated</p>" });
    expect(mocks.dispatch).toHaveBeenLastCalledWith({
      type: "update",
      sentences: "<p>Updated</p>",
    });
    rerender({ text: "" });
    unmount();
    expect(mocks.dispatch).toHaveBeenCalledTimes(2);
  });

  test("preserves effect order around tool-specific highlighting", () => {
    const events: string[] = [];
    mocks.dispatch.mockImplementation(() => events.push("tagged document"));
    const mutate = vi.fn(() => events.push("request"));
    renderHook(() => {
      useTaggedReviewDocument("<p>Tagged</p>");
      useEffect(() => {
        events.push("highlight");
      }, []);
      useReviewDocument(mutate);
    });
    expect(events).toEqual(["tagged document", "highlight", "request"]);
    mocks.dispatch.mockReset();
  });
});
