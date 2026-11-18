import { LogicalFlowReviewProvider } from "#components/Review/LogicalFlow.tsx";
import { FC, ReactNode } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { onLogicalFlow } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const { ltik } = usePageContext();
  return (
    <LogicalFlowReviewProvider
      fetchFunction={(data) => onLogicalFlow({ ...data, ltik })}
    >
      {children}
    </LogicalFlowReviewProvider>
  );
};
