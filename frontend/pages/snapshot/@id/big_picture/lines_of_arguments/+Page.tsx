import {
  LinesOfArguments,
  LinesOfArgumentsContext,
} from "#components/Review/LinesOfArguments";
import { useSuspenseQuery } from "@tanstack/react-query";
import { withFallback } from "vike-react-query";
import { onLinesOfArguments } from "./Page.telefunc";
import { SnapshotReviewGate } from "../../SnapshotReviewGate";

function Review({ id }: { id: string }) {
  const result = useSuspenseQuery({
    queryKey: ["lines_of_arguments", id],
    queryFn: async () => {
      const analysis = await onLinesOfArguments(id);
      if ("error" in analysis) {
        // TODO: this should be handled...
        // in particular, forbidden errors which should be posted to AccessDeniedReviewTool.
        throw new Error(
          analysis.error.detail ||
            "Unknown error occurred while fetching Lines of Arguments data."
        );
      }
      return analysis;
    },
  });

  return (
    <LinesOfArgumentsContext
      value={{ pending: result.isLoading, review: result.data?.analysis }}
    >
      <LinesOfArguments />
    </LinesOfArgumentsContext>
  );
}

export const Page = withFallback(() => (
  <SnapshotReviewGate tool="lines_of_arguments" Review={Review} />
));
