import { ProfessionalToneReviewProvider } from "#components/Review/ProfessionalTone.tsx";
import { FC, ReactNode } from "react";
import { onProfessionalTone } from "./Wrapper.telefunc";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => (
  <ProfessionalToneReviewProvider fetchFunction={onProfessionalTone}>
    {children}
  </ProfessionalToneReviewProvider>
);
