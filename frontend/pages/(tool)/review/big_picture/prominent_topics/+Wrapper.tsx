import { ProminentTopicsReviewProvider } from "#components/Review/ProminentTopics.tsx";
import { FC, ReactNode } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { onProminentTopics } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const { ltik } = usePageContext();
  return (
    <ProminentTopicsReviewProvider
      fetchFunction={(data) => onProminentTopics({ ...data, ltik })}
    >
      {children}
    </ProminentTopicsReviewProvider>
  );
};
