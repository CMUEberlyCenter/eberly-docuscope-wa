import {
  ProfessionalTone,
  ProfessionalToneContext,
} from "#components/Review/ProfessionalTone";
import { useSuspenseQuery } from "@tanstack/react-query";
import { onProfessionalTone } from "./Page.telefunc";
import { SnapshotReviewGate } from "../../SnapshotReviewGate";

function Review({ id }: { id: string }) {
  const result = useSuspenseQuery({
    queryKey: ["professional_tone", id],
    queryFn: async () => {
      const analysis = await onProfessionalTone(id);
      if ("error" in analysis) {
        throw new Error(
          analysis.error?.detail ||
            "Unknown error occurred while fetching Professional Tone data."
        );
      }
      return analysis;
    },
  });

  return (
    <ProfessionalToneContext
      value={{ pending: result.isLoading, review: result.data?.analysis }}
    >
      <ProfessionalTone />
    </ProfessionalToneContext>
  );
}

export const Page = () => (
  <SnapshotReviewGate tool="professional_tone" Review={Review} />
);
