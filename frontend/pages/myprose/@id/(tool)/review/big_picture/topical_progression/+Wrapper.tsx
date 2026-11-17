import { OnTopicReviewProvider } from "#components/ReviewContext/OnTopicDataContext.tsx";
import { FC, ReactNode } from "react";
import { onTermMatrix } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <OnTopicReviewProvider fetcher={onTermMatrix}>
      {children}
    </OnTopicReviewProvider>
  );
};
