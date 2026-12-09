import "#components/Review/Review.scss";
import {
  isToolCategory,
  ToolCategory,
} from "#components/ReviewNavigation/ReviewToolCategoryNav";
import { useReviewToolContext } from "#components/ReviewNavigation/ReviewToolContextProvider.tsx";
import { ReviewLayout } from "#layouts/ReviewLayout.tsx";
import { FC, ReactNode, useCallback } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";

export const Layout: FC<{ children: ReactNode }> = ({ children }) => {
  const [reviewToolContext] = useReviewToolContext();
  const { urlPathname, urlParsed } = usePageContext();
  const match = urlPathname.match(/\/review\/([^/]+)/);
  const activeTab = (match?.at(1) as ToolCategory) ?? "big_picture";

  const onSelect = useCallback(
    (key: string | null) => {
      if (isToolCategory(key)) {
        const searchParams = urlParsed.searchOriginal || "";
        if (key in reviewToolContext && reviewToolContext[key]) {
          navigate(`/review/${key}/${reviewToolContext[key]}${searchParams}`);
        } else {
          navigate(`/review/${key}${searchParams}`);
        }
      }
    },
    [reviewToolContext, urlParsed]
  );

  return (
    <ReviewLayout activeKey={activeTab} onSelect={onSelect}>
      {children}
    </ReviewLayout>
  );
};
