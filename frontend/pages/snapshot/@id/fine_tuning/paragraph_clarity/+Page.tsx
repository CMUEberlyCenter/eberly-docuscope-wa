import {
  ParagraphClarity,
  ParagraphClarityContext,
} from "#components/Review/ParagraphClarity";
import { useSuspenseQuery } from "@tanstack/react-query";
import { onParagraphClarity } from "./Page.telefunc";
import { SnapshotReviewGate } from "../../SnapshotReviewGate";

function Review({ id }: { id: string }) {
  const result = useSuspenseQuery({
    queryKey: ["paragraph_clarity", id],
    queryFn: async () => {
      const analysis = await onParagraphClarity(id);
      if ("error" in analysis) {
        throw new Error(
          analysis.error?.detail ||
            "Unknown error occurred while fetching Paragraph Clarity data."
        );
      }
      return analysis;
    },
  });

  return (
    <ParagraphClarityContext
      value={{ pending: result.isLoading, review: result.data?.analysis }}
    >
      <ParagraphClarity />
    </ParagraphClarityContext>
  );
}

export const Page = () => (
  <SnapshotReviewGate tool="paragraph_clarity" Review={Review} />
);
