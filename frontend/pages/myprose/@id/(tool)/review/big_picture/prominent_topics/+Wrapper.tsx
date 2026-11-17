import { ProminentTopicsReviewProvider } from "#components/Review/ProminentTopics.tsx";
import { FC, ReactNode } from "react";
import { onProminentTopics } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ProminentTopicsReviewProvider fetchFunction={onProminentTopics}>
      {children}
    </ProminentTopicsReviewProvider>
  );
};
