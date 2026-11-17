import { LinesOfArgumentsReviewProvider } from "#components/Review/LinesOfArguments.tsx";
import { FC, ReactNode } from "react";
import { onLinesOfArguments } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <LinesOfArgumentsReviewProvider fetchFunction={onLinesOfArguments}>
      {children}
    </LinesOfArgumentsReviewProvider>
  );
};
