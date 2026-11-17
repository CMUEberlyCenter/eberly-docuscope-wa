import { SourcesReviewProvider } from "#components/Review/Sources.tsx";
import { FC, ReactNode } from "react";
import { onSources } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <SourcesReviewProvider fetchFunction={onSources}>
      {children}
    </SourcesReviewProvider>
  );
};
