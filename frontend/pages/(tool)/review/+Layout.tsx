import "#components/Review/Review.scss";
import {
  isToolCategory,
  ReviewToolCategoryNav,
  ToolCategory,
} from "#components/ReviewNavigation/ReviewToolCategoryNav";
import { useReviewToolContext } from "#components/ReviewNavigation/ReviewToolContextProvider.tsx";
import { UserTextView } from "#components/UserTextView/UserTextView.tsx";
import { SplitLayout } from "#layouts/SplitLayout";
import { ToolLayout } from "#layouts/ToolLayout";
import { FC, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";

export const Layout: FC<{ children: ReactNode }> = ({ children }) => {
  const { t } = useTranslation("review");
  const [reviewToolContext] = useReviewToolContext();
  const { urlPathname, urlParsed } = usePageContext();
  const match = urlPathname.match(/\/review\/([^/]+)/);
  const activeTab = (match?.at(1) as ToolCategory) ?? "big_picture";

  const onSelect = (key: string | null) => {
    if (isToolCategory(key)) {
      const searchParams = urlParsed.searchOriginal || "";
      if (key in reviewToolContext && reviewToolContext[key]) {
        navigate(`/review/${key}/${reviewToolContext[key]}${searchParams}`);
      } else {
        navigate(`/review/${key}${searchParams}`);
      }
    }
  };
  return (
    <SplitLayout>
      <UserTextView className="my-1" />
      <ToolLayout stage={t("snapshot")}>
        <ReviewToolCategoryNav activeKey={activeTab} onSelect={onSelect} />
        {children}
      </ToolLayout>
    </SplitLayout>
  );
};
