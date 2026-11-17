import { LogicalFlowReviewProvider } from "#components/Review/LogicalFlow.tsx";
import { FC, ReactNode } from "react";
import { onLogicalFlow } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <LogicalFlowReviewProvider fetchFunction={onLogicalFlow}>
      {children}
    </LogicalFlowReviewProvider>
  );
};
