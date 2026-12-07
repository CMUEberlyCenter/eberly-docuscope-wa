import { TopicalProgression } from "#components/Review/TopicalProgression";
import { OnTopicDataContext } from "#components/ReviewContext/OnTopicDataContext";
import { useReviewDispatch } from "#components/ReviewContext/ReviewContext";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { onTopicalProgression } from "./Page.telefunc";
import { SnapshotReviewGate } from "../../SnapshotReviewGate";

function Review({ id }: { id: string }) {
  const dispatch = useReviewDispatch();
  const result = useSuspenseQuery({
    queryKey: ["topical_progression", id],
    queryFn: async () => {
      const analysis = await onTopicalProgression(id);
      if ("error" in analysis) {
        throw new Error(
          analysis.error?.detail ||
            "Unknown error occurred while fetching Topical Progression data."
        );
      }
      return analysis;
    },
  });
  useEffect(() => {
    const { analysis } = result.data ?? {};
    if (analysis && "response" in analysis && analysis.response.html) {
      // Update the review context with the onTopic tagged sentences
      dispatch({ type: "update", sentences: analysis.response.html });
    }
    return () => {
      dispatch({ type: "remove" });
    };
  }, [result, dispatch]);

  return (
    <OnTopicDataContext
      value={{ pending: result.isLoading, review: result.data?.analysis }}
    >
      <TopicalProgression />
    </OnTopicDataContext>
  );
}

export const Page = () => (
  <SnapshotReviewGate
    tool="term_matrix"
    Review={Review}
    toolLabel="organization"
  />
);
