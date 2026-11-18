import { LinesOfArgumentsReviewProvider } from "#components/Review/LinesOfArguments.tsx";
import { FC, ReactNode } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { onLinesOfArguments } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const { ltik } = usePageContext();
  return (
    <LinesOfArgumentsReviewProvider
      fetchFunction={(data) => onLinesOfArguments({ ...data, ltik })}
    >
      {children}
    </LinesOfArgumentsReviewProvider>
  );
};
