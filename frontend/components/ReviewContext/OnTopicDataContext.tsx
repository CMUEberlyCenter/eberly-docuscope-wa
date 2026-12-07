import {
  ErrorDataError,
  isErrorData,
  OnTopicReviewData,
  OptionalReviewData,
} from "#/lib/ReviewResponse";
import { useMutation } from "@tanstack/react-query";
import {
  createContext,
  FC,
  ReactNode,
  use,
  useCallback,
  useState,
} from "react";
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

  const { isPending, mutate } = useMutation({
    mutationFn: async (data: { document: string }) => {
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
    onSuccess: () => {
      if (ltik) {
        onGrade(ltik, 1.0, { tool: "ontopic" });
      }
    },
    onError: (error) => {
      console.error("Error fetching Sentences review:", error);
    },
  });

  const requestReview = useCallback(
    (data: { document: string }) => {
      dispatch({ type: "unset" });
      dispatch({ type: "remove" });
      mutate(data, {
        onSuccess: (result) => {
          setReview(result);
          if (result.response.html) {
            dispatch({ type: "update", sentences: result.response.html });
          }
        },
        onError: (error) => setReview({ tool: "ontopic", error }),
      });
    },
    [dispatch, mutate]
  );

  return {
    review,
    mutation: { mutate: requestReview },
    pending: isPending,
  };
}

export const OnTopicReviewProvider: FC<{
  children: ReactNode;
  fetcher: ReviewFetch<OnTopicReviewData>;
}> = ({ children, fetcher }) => {
  const ontopic = useOnTopicReview(fetcher);
  return <OnTopicDataContext value={ontopic}>{children}</OnTopicDataContext>;
};
