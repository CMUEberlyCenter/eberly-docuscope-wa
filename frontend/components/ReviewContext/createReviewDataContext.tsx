import { ErrorDetails } from "#/lib/ProblemDetails.ts";
import {
  Analysis,
  ErrorDataError,
  isErrorData,
  OptionalReviewData,
  ReviewTool,
} from "#/lib/ReviewResponse";
import { WritingTask } from "#/lib/WritingTask";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { onGrade } from "./createReviewDataContext.telefunc";
import { useReviewDispatch } from "./ReviewContext";

export type ReviewFetch<T extends Analysis> = (args: {
  document: string;
  /** The ID of the writing task */
  writing_task?: string;
}) => Promise<{ input?: string; analysis: T } | { error: ErrorDetails }>;

type ReviewRequest = {
  document: string;
  writing_task?: Optional<WritingTask>;
};

export function useReview<T extends Analysis>(
  tool: ReviewTool,
  fetchFunction: ReviewFetch<T>
) {
  const dispatch = useReviewDispatch();
  const { ltik } = usePageContext();

  const { data, error, isPending, mutate } = useMutation({
    mutationFn: async ({ document, writing_task }: ReviewRequest) => {
      if (!document) {
        throw new Error("No document to review");
      }
      const result = await fetchFunction({
        document,
        writing_task: writing_task?.info.id,
      });
      if (!result) {
        throw new Error("No review data returned");
      }
      if (isErrorData(result)) {
        throw new ErrorDataError(result);
      }
      const { input, analysis } = result as { input: string; analysis: T };
      return { input, analysis, writing_task };
    },
    // Grading still applies to every successful request, even if a newer review
    // has replaced it on screen.
    onSuccess: ({ input, writing_task }) => {
      if (ltik) {
        onGrade(ltik, 1.0, {
          tool,
          task_id: writing_task?.info.id ?? "",
          input_length: input.length,
          // TODO: ability to reconstruct student final state.
          // TODO: document: input,
          // TODO: data: [...prev, data]
        });
      }
    },
    onError: (error) => {
      console.error(`Error fetching ${tool} review:`, error);
    },
  });

  const requestReview = useCallback(
    (request: ReviewRequest) => {
      const clearHighlights = () => dispatch({ type: "unset" });
      clearHighlights();
      dispatch({ type: "remove" });
      // Per-call callbacks run only for the current, mounted observer.
      mutate(request, {
        onSuccess: clearHighlights,
        onError: clearHighlights,
      });
    },
    [dispatch, mutate]
  );
  const review = useMemo<OptionalReviewData<T>>(
    () => (error ? { tool, error } : (data?.analysis ?? null)),
    [data, error, tool]
  );

  return {
    taggedDocument: data?.input ?? "",
    review,
    mutation: { mutate: requestReview },
    pending: isPending,
  };
}

export type ReviewDataContext<T extends Analysis> = {
  review: OptionalReviewData<T>;
  pending: boolean;
  taggedDocument?: string;
  mutation?: ReturnType<typeof useReview<T>>["mutation"];
};
