import {
  LogicalFlow,
  LogicalFlowContext,
} from "#components/Review/LogicalFlow";
import { useSuspenseQuery } from "@tanstack/react-query";
import { onLogicalFlow } from "./Page.telefunc";
import { SnapshotReviewGate } from "../../SnapshotReviewGate";

function Review({ id }: { id: string }) {
  const result = useSuspenseQuery({
    queryKey: ["logical_flow", id],
    queryFn: async () => {
      const analysis = await onLogicalFlow(id);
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
    <LogicalFlowContext
      value={{ pending: result.isLoading, review: result.data?.analysis }}
    >
      <LogicalFlow />
    </LogicalFlowContext>
  );
}

export const Page = () => (
  <SnapshotReviewGate tool="logical_flow" Review={Review} />
);
