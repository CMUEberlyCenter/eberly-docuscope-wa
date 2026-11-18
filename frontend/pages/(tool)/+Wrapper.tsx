import { AssignmentProvider } from "#components/AssignmentContext/AssignmentContext.tsx";
import { ImportProvider } from "#components/FileUpload/ImportProvider.tsx";
import { UserProvider } from "#components/UserContext/UserContext.tsx";
import { WritingTaskProvider } from "#components/WritingTaskContext/WritingTaskContext";
import { type FC, type ReactNode } from "react";
import { useData } from "vike-react/useData";
import { usePageContext } from "vike-react/usePageContext";
import type { Data } from "./+data";

const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const data = useData<Data>();
  const pageContext = usePageContext();
  return (
    <AssignmentProvider initial={{ activityTitle: data.activityTitle }}>
      <UserProvider initial={data.user}>
        <WritingTaskProvider initial={data}>
          <ImportProvider
            clientId={pageContext.google?.clientId}
            apiKey={pageContext.google?.apiKey}
            appId={pageContext.google?.appKey}
          >
            {children}
          </ImportProvider>
        </WritingTaskProvider>
      </UserProvider>
    </AssignmentProvider>
  );
};
export default Wrapper;
