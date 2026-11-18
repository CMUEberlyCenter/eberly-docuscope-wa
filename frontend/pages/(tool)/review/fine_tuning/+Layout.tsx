import { useFileText } from "#components/FileUpload/FileTextContext.tsx";
import {
  FineTuningButtonToolbar,
  FineTuningTool,
} from "#components/ReviewNavigation/FineTuningButtonToolbar.tsx";
import { useReviewToolContext } from "#components/ReviewNavigation/ReviewToolContextProvider.tsx";
import { useWritingTask } from "#components/WritingTaskContext/WritingTaskContext.tsx";
import { FC, ReactNode } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";

export const Layout: FC<{ children: ReactNode }> = ({ children }) => {
  const { urlPathname, urlParsed } = usePageContext();
  const [document] = useFileText();
  const [, setReviewToolContext] = useReviewToolContext();
  const [{ task }] = useWritingTask();
  const match = urlPathname.match(/\/review\/fine_tuning\/([^/]+)/);
  const activeTool = (match?.at(1) as FineTuningTool) ?? null;
  const onSelect = (key: FineTuningTool) => {
    const searchParams = urlParsed.searchOriginal || "";
    if (key === activeTool) {
      setReviewToolContext({ fine_tuning: null });
      navigate(`/review/fine_tuning${searchParams}`);
    } else {
      setReviewToolContext({ fine_tuning: key });
      navigate(`/review/fine_tuning/${key}${searchParams}`);
    }
  };

  return (
    <div className="tw:h-full tw:flex tw:flex-col tw:overflow-auto">
      <FineTuningButtonToolbar
        activeTool={activeTool}
        onSelect={onSelect}
        task={task}
        enabled={document?.trim() ? ["*"] : []}
      />
      {children}
    </div>
  );
};
