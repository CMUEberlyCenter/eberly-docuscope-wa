import { FileTextProvider } from "#components/FileUpload/FileTextContext";
import { ReviewProvider } from "#components/ReviewContext/ReviewContext";
import { ReviewToolContextProvider } from "#components/ReviewNavigation/ReviewToolContextProvider.tsx";
import { WritingTaskProvider } from "#components/WritingTaskContext/WritingTaskContext";
import { FC, ReactNode } from "react";
import { useData } from "vike-react/useData";
import { Data } from "./+data";

export const Wrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const { task, segmented } = useData<Data>();

  return (
    <WritingTaskProvider initial={{ task, taskId: task.info.id }}>
      <FileTextProvider initial={{ text: segmented }}>
        <ReviewProvider>
          <ReviewToolContextProvider>{children}</ReviewToolContextProvider>
        </ReviewProvider>
      </FileTextProvider>
    </WritingTaskProvider>
  );
};
