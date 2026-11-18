import { SourcesReviewProvider } from "#components/Review/Sources.tsx";
import { FC, ReactNode } from "react";
import { onSources } from "./Wrapper.telefunc";
import { usePageContext } from "vike-react/usePageContext";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const { ltik } = usePageContext();
  return (
    <SourcesReviewProvider
      fetchFunction={(data) => onSources({ ...data, ltik })}
    >
      {children}
    </SourcesReviewProvider>
  );
};
