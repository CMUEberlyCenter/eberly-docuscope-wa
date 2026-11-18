import { ProfessionalToneReviewProvider } from "#components/Review/ProfessionalTone.tsx";
import { FC, ReactNode } from "react";
import { onProfessionalTone } from "./Wrapper.telefunc";
import { usePageContext } from "vike-react/usePageContext";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const { ltik } = usePageContext();
  return (
    <ProfessionalToneReviewProvider
      fetchFunction={(data) => onProfessionalTone({ ...data, ltik })}
    >
      {children}
    </ProfessionalToneReviewProvider>
  );
};
