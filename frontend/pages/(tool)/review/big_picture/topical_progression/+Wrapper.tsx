import { OnTopicReviewProvider } from "#components/ReviewContext/OnTopicDataContext.tsx";
import { FC, ReactNode } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { onTermMatrix } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const { ltik } = usePageContext();
  return (
    <OnTopicReviewProvider fetcher={(data) => onTermMatrix({ ...data, ltik })}>
      {children}
    </OnTopicReviewProvider>
  );
};
