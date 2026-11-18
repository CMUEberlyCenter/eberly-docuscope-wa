import {
  ExpectationFetchProvider,
  ExpectationsDataProvider,
} from "#components/Review/Expectations.tsx";
import { FC, ReactNode } from "react";
import { onExpectation } from "./Wrapper.telefunc";
import { usePageContext } from "vike-react/usePageContext";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const { ltik } = usePageContext();
  return (
    <ExpectationFetchProvider
      fetchFunction={(data) => onExpectation({ ...data, ltik })}
    >
      <ExpectationsDataProvider>{children}</ExpectationsDataProvider>
    </ExpectationFetchProvider>
  );
};
