import {
  ExpectationFetchProvider,
  ExpectationsDataProvider,
} from "#components/Review/Expectations.tsx";
import { FC, ReactNode } from "react";
import { onExpectation } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ExpectationFetchProvider fetchFunction={onExpectation}>
      <ExpectationsDataProvider>{children}</ExpectationsDataProvider>
    </ExpectationFetchProvider>
  );
};
