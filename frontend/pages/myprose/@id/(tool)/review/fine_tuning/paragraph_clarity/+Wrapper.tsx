import { ParagraphClarityReviewProvider } from "#components/Review/ParagraphClarity.tsx";
import { FC, ReactNode } from "react";
import { onParagraphClarity } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ParagraphClarityReviewProvider fetchFunction={onParagraphClarity}>
      {children}
    </ParagraphClarityReviewProvider>
  );
};
