import type { LogicalFlowData, OnTopicReviewData } from "#lib/ReviewResponse";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { useReview } from "./createReviewDataContext";
import { OnTopicReviewProvider, useOnTopicData } from "./OnTopicDataContext";

const { dispatch, onGrade } = vi.hoisted(() => ({
  dispatch: vi.fn(),
  onGrade: vi.fn(),
}));

vi.mock("./ReviewContext", () => ({ useReviewDispatch: () => dispatch }));
vi.mock("./createReviewDataContext.telefunc", () => ({ onGrade }));
vi.mock("vike-react/usePageContext", () => ({
  usePageContext: () => ({ ltik: "launch-token" }),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

test("a late review does not replace the latest result or clear its highlights", async () => {
  const older = Promise.withResolvers<{
    input: string;
    analysis: LogicalFlowData;
  }>();
  const newer = Promise.withResolvers<{
    input: string;
    analysis: LogicalFlowData;
  }>();
  const client = new QueryClient();
  const { result } = renderHook(
    () =>
      useReview("logical_flow", ({ document }) =>
        document === "older" ? older.promise : newer.promise
      ),
    {
      wrapper: ({ children }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    }
  );
  act(() => {
    result.current.mutation.mutate({ document: "older" });
    result.current.mutation.mutate({ document: "newer" });
  });

  const newest = {
    input: "<p>Newer review</p>",
    analysis: { tool: "logical_flow", response: [] } satisfies LogicalFlowData,
  };
  newer.resolve(newest);
  await waitFor(() => expect(result.current.review).toBe(newest.analysis));
  dispatch.mockClear();

  older.resolve({
    input: "<p>Older review</p>",
    analysis: { tool: "logical_flow", response: [] },
  });
  await waitFor(() => expect(onGrade).toHaveBeenCalledTimes(2));
  expect(result.current.taggedDocument).toBe(newest.input);
  expect(result.current.review).toBe(newest.analysis);
  expect(dispatch).not.toHaveBeenCalled();
});

test("a late OnTopic result does not replace the latest tagged document", async () => {
  const older = Promise.withResolvers<{ analysis: OnTopicReviewData }>();
  const newer = Promise.withResolvers<{ analysis: OnTopicReviewData }>();
  const client = new QueryClient();
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={client}>
      <OnTopicReviewProvider
        fetcher={({ document }) =>
          document === "older" ? older.promise : newer.promise
        }
      >
        {children}
      </OnTopicReviewProvider>
    </QueryClientProvider>
  );
  const { result } = renderHook(useOnTopicData, { wrapper });
  act(() => {
    result.current.mutation?.mutate({ document: "older" });
    result.current.mutation?.mutate({ document: "newer" });
  });

  const newest: OnTopicReviewData = {
    tool: "ontopic",
    response: { html: "<p>Newer review</p>" },
  };
  newer.resolve({ analysis: newest });
  await waitFor(() => {
    expect(result.current.review).toBe(newest);
    expect(dispatch).toHaveBeenLastCalledWith({
      type: "update",
      sentences: newest.response.html,
    });
  });
  dispatch.mockClear();

  older.resolve({
    analysis: { tool: "ontopic", response: { html: "<p>Older review</p>" } },
  });
  await waitFor(() => expect(onGrade).toHaveBeenCalledTimes(2));
  expect(result.current.review).toBe(newest);
  expect(dispatch).not.toHaveBeenCalled();
});
