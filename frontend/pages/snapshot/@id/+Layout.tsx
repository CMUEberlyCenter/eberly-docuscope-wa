import "#components/Review/Review.scss";
import {
  isToolCategory,
  ReviewToolCategoryNav,
  ToolCategory,
} from "#components/ReviewNavigation/ReviewToolCategoryNav";
import { useReviewToolContext } from "#components/ReviewNavigation/ReviewToolContextProvider.tsx";
import { TaskViewerButton } from "#components/TaskViewer/TaskViewer";
import { Skeleton } from "#components/ui/skeleton.tsx";
import { UneditableIcon } from "#components/UneditableIcon/UneditableIcon";
import { UserText } from "#components/UserTextView/UserText";
import { SplitLayout } from "#layouts/SplitLayout";
import { ToolLayout } from "#layouts/ToolLayout";
import { Activity, FC, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useData } from "vike-react/useData";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";
import { Data } from "./+data";

type SnapshotLayoutProps = {
  children: ReactNode;
};

export const Layout: FC<SnapshotLayoutProps> = ({ children }) => {
  const { t } = useTranslation("review");
  const { file, filename } = useData<Data>();
  const [reviewToolContext] = useReviewToolContext();
  const pageContext = usePageContext();
  const id = pageContext.routeParams.id as string;
  const match = pageContext.urlPathname.match(/\/snapshot\/[^/]+\/([^/]+)/);
  const activeTab = (match?.at(1) as ToolCategory) ?? "big_picture";

  const onSelect = (key: string | null) => {
    if (isToolCategory(key)) {
      if (key in reviewToolContext && reviewToolContext[key]) {
        navigate(`/snapshot/${id}/${key}/${reviewToolContext[key]}`);
      } else {
        navigate(`/snapshot/${id}/${key}`);
      }
    }
  };
  return (
    <SplitLayout>
      <main className={"tw:flex tw:flex-col tw:my-1"}>
        <header className="tw:flex tw:justify-between tw:items-center border rounded-top bg-light px-3">
          <span>{filename}</span>
          <TaskViewerButton />
          <UneditableIcon />
        </header>
        <Activity mode={!file ? "visible" : "hidden"}>
          <div className="tw:flex tw:flex-col tw:items-center tw:gap-4 tw:p-2 tw:animation-pulse">
            <Skeleton className="tw:h-10 tw:w-full tw:rounded-lg tw:p-2 tw:h-[10rem] tw:bg-gray-200" />
            <Skeleton className="tw:h-10 tw:w-full tw:rounded-lg tw:p-2 tw:h-[10rem] tw:bg-gray-200" />
            <Skeleton className="tw:h-10 tw:w-full tw:rounded-lg tw:p-2 tw:h-[10rem] tw:bg-gray-200" />
          </div>
        </Activity>
        <Activity mode={file ? "visible" : "hidden"}>
          <UserText className="tw:overflow-auto border-top tw:grow" />
        </Activity>
      </main>
      <ToolLayout stage={t("snapshot")}>
        <ReviewToolCategoryNav activeKey={activeTab} onSelect={onSelect} />
        <div className="tw:h-full tw:flex tw:flex-col tw:overflow-auto">
          {children}
        </div>
      </ToolLayout>
    </SplitLayout>
  );
};
