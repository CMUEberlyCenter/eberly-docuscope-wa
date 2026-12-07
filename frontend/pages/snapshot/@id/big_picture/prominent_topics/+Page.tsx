import {
  ProminentTopics,
  ProminentTopicsContext,
} from "#components/Review/ProminentTopics";
import { useSuspenseQuery } from "@tanstack/react-query";
import { onProminentTopics } from "./Page.telefunc";
import { SnapshotReviewGate } from "../../SnapshotReviewGate";

function Review({ id }: { id: string }) {
  const result = useSuspenseQuery({
    queryKey: ["prominent_topics", id],
    queryFn: async () => {
      const analysis = await onProminentTopics(id);
      if ("error" in analysis) {
        throw new Error(
          analysis.error?.detail ||
            "Unknown error occurred while fetching Prominent Topics data."
        );
      }
      return analysis;
    },
  });

  return (
    <ProminentTopicsContext
      value={{ pending: result.isLoading, review: result.data?.analysis }}
    >
      <ProminentTopics />
    </ProminentTopicsContext>
  );
}

export const Page = () => (
  <SnapshotReviewGate tool="prominent_topics" Review={Review} />
);
