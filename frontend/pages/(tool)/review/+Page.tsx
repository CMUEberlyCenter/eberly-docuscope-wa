import { useFileText } from "#components/FileUpload/FileTextContext.tsx";
import { NullTool } from "#components/Review/NullTool";
import {
  BigPictureButtonToolbar,
  BigPictureTool,
} from "#components/ReviewNavigation/BigPictureButtonToolbar.tsx";
import { useReviewToolContext } from "#components/ReviewNavigation/ReviewToolContextProvider.tsx";
import { useWritingTask } from "#components/WritingTaskContext/WritingTaskContext.tsx";
import { FC } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";

export const Page: FC = () => {
  // Use a simplified version of the big picture layout as a redirect guard breaks LTI deep linking.
  // As such this should only be hit when the user first lands on the review endpoint.
  const {
    urlParsed: { searchOriginal },
  } = usePageContext();
  const { t } = useTranslation("review");
  const [, setReviewToolContext] = useReviewToolContext();
  const [{ task }] = useWritingTask();
  const [document] = useFileText();
  const onSelect = (key: BigPictureTool) => {
    const searchParams = searchOriginal || "";
    setReviewToolContext({ big_picture: key });
    navigate(`/review/big_picture/${key}${searchParams}`);
  };

  return (
    <div className="tw:h-full tw:flex tw:flex-col tw:overflow-auto">
      <BigPictureButtonToolbar
        activeTool={null}
        onSelect={onSelect}
        task={task}
        enabled={document?.trim() ? ["*"] : []}
      />
      <NullTool text={t("null.big_picture")} />
    </div>
  );
};
