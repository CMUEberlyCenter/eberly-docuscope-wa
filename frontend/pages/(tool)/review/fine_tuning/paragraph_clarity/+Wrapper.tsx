import { ParagraphClarityReviewProvider } from "#components/Review/ParagraphClarity.tsx";
import { FC, ReactNode } from "react";
import { onParagraphClarity } from "./Wrapper.telefunc";
import { usePageContext } from "vike-react/usePageContext";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const { ltik } = usePageContext();
  return (
    <ParagraphClarityReviewProvider
      fetchFunction={(data) => onParagraphClarity({ ...data, ltik })}
    >
      {children}
    </ParagraphClarityReviewProvider>
  );
};
