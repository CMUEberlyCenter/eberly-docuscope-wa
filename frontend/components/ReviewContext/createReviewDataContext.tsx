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
import { useState } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { onGrade } from "./createReviewDataContext.telefunc";
import { useReviewDispatch } from "./ReviewContext";

export type ReviewFetch<T extends Analysis> = (args: {
  document: string;
  /** The ID of the writing task */
  writing_task?: string;
}) => Promise<{ input?: string; analysis: T } | { error: ErrorDetails }>;

export function useReview<T extends Analysis>(
  tool: ReviewTool,
  fetchFunction: ReviewFetch<T>
) {
  const [taggedDocument, setTaggedDocument] = useState<string>("");
  const [review, setReview] = useState<OptionalReviewData<T>>(null);
  const dispatch = useReviewDispatch();
  const { ltik } = usePageContext();

  const mutation = useMutation({
    mutationFn: async ({
      document,
      writing_task,
    }: {
      document: string;
      writing_task?: Optional<WritingTask>;
    }) => {
      setTaggedDocument("");
      setReview(null);
      dispatch({ type: "unset" }); // probably not needed, but just in case
      dispatch({ type: "remove" }); // fix for #225 - second import not refreshing view.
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
    onSuccess: ({
      input,
      analysis,
      writing_task,
    }: {
      input: string;
      analysis: T;
      writing_task?: Optional<WritingTask>;
    }) => {
      dispatch({ type: "unset" });
      setTaggedDocument(input);
      // check if isErrorData? - should be handled in component
      setReview(analysis);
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
      dispatch({ type: "unset" });
      setReview({ tool, error });
      console.error(`Error fetching ${tool} review:`, error);
    },
  });

  return {
    taggedDocument,
    review,
    mutation,
    pending: mutation.isPending,
  };
}

export type ReviewDataContext<T extends Analysis> = {
  review: OptionalReviewData<T>;
  pending: boolean;
  taggedDocument?: string;
  mutation?: ReturnType<typeof useReview<T>>["mutation"];
};
