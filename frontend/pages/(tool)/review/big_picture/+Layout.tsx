import { useFileText } from "#components/FileUpload/FileTextContext.tsx";
import {
  BigPictureButtonToolbar,
  BigPictureTool,
} from "#components/ReviewNavigation/BigPictureButtonToolbar";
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
  const match = urlPathname.match(/\/review\/big_picture\/([^/]+)/);
  const activeTool = (match?.at(1) as BigPictureTool) ?? null;
  const onSelect = (key: BigPictureTool) => {
    const searchParams = urlParsed.searchOriginal || "";
    if (key === activeTool) {
      setReviewToolContext({ big_picture: null });
      navigate(`/review/big_picture${searchParams}`);
    } else {
      setReviewToolContext({ big_picture: key });
      navigate(`/review/big_picture/${key}${searchParams}`);
    }
  };

  return (
    <div className="tw:h-full tw:flex tw:flex-col tw:overflow-auto">
      <BigPictureButtonToolbar
        activeTool={activeTool}
        onSelect={onSelect}
        task={task}
        enabled={document?.trim() ? ["*"] : []}
      />
      {children}
    </div>
  );
};
