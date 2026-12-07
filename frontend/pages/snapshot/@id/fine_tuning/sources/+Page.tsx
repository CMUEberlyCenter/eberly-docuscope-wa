import { Sources, SourcesContext } from "#components/Review/Sources";
import { useSuspenseQuery } from "@tanstack/react-query";
import { onSources } from "./Page.telefunc";
import { SnapshotReviewGate } from "../../SnapshotReviewGate";

function Review({ id }: { id: string }) {
  const result = useSuspenseQuery({
    queryKey: ["sources", id],
    queryFn: async () => {
      const analysis = await onSources(id);
      if ("error" in analysis) {
        throw new Error(
          analysis.error?.detail ||
            "Unknown error occurred while fetching Sources data."
        );
      }
      return analysis;
    },
  });

  return (
    <SourcesContext
      value={{ pending: result.isLoading, review: result.data?.analysis }}
    >
      <Sources />
    </SourcesContext>
  );
}

export const Page = () => <SnapshotReviewGate tool="sources" Review={Review} />;
