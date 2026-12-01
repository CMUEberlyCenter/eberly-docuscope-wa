import {
  ErrorDataError,
  isErrorData,
  OnTopicReviewData,
  OptionalReviewData,
} from "#/lib/ReviewResponse";
import { useMutation } from "@tanstack/react-query";
import { createContext, FC, ReactNode, use, useState } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { useReviewDispatch } from "./ReviewContext";
import { ReviewFetch } from "./createReviewDataContext";
import { onGrade } from "./createReviewDataContext.telefunc";

export type OnTopicDataContext = {
  review: OptionalReviewData<OnTopicReviewData>;
  pending: boolean;
  taggedDocument?: string;
  mutation?: ReturnType<typeof useOnTopicReview>["mutation"];
};

export const OnTopicDataContext = createContext<OnTopicDataContext | null>(
  null
);

export const useOnTopicData = () => {
  const context = use(OnTopicDataContext);
  if (!context) {
    throw new Error("useOnTopicData must be used within a OnTopicDataProvider");
  }
  return context;
};

function useOnTopicReview(fetcher: ReviewFetch<OnTopicReviewData>) {
  const [review, setReview] =
    useState<OptionalReviewData<OnTopicReviewData>>(null);
  const dispatch = useReviewDispatch();
  const { ltik } = usePageContext();

  const mutation = useMutation({
    mutationFn: async (data: { document: string }) => {
      dispatch({ type: "unset" }); // probably not needed, but just in case
      dispatch({ type: "remove" }); // fix for #225 - second import not refreshing view.
      const response = await fetcher(data);
      if (!response) {
        throw new Error("No review data returned");
      }
      if (isErrorData(response)) {
        throw new ErrorDataError(response);
      }
      const { analysis } = response as { analysis: OnTopicReviewData };
      return analysis;
    },
    onSuccess: (data: OnTopicReviewData) => {
      setReview(data);
      if (data.response.html) {
        dispatch({ type: "update", sentences: data.response.html });
      }
      if (ltik) {
        onGrade(ltik, 1.0, { tool: "ontopic" });
      }
    },
    onError: (error) => {
      console.error("Error fetching Sentences review:", error);
      setReview({ tool: "ontopic", error });
    },
  });
  return {
    review,
    mutation,
    setReview,
    pending: mutation.isPending,
  };
}

export const OnTopicReviewProvider: FC<{
  children: ReactNode;
  fetcher: ReviewFetch<OnTopicReviewData>;
}> = ({ children, fetcher }) => {
  const ontopic = useOnTopicReview(fetcher);
  return <OnTopicDataContext value={ontopic}>{children}</OnTopicDataContext>;
};
