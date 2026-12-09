import { UserButton } from "#components/auth/user/user-button.tsx";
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
  const pageContext = usePageContext();
  const id = pageContext.routeParams.id as string;
  const match = pageContext.urlPathname.match(
    /\/myprose\/[^/]+\/review\/([^/]+)/
  );
  const activeTab = (match?.at(1) as ToolCategory) ?? "big_picture";

  const onSelect = useCallback(
    (key: string | null) => {
      if (isToolCategory(key)) {
        if (key in reviewToolContext && reviewToolContext[key]) {
          navigate(`/myprose/${id}/review/${key}/${reviewToolContext[key]}`);
        } else {
          navigate(`/myprose/${id}/review/${key}`);
        }
      }
    },
    [reviewToolContext, id]
  );

  return (
    <ReviewLayout
      activeKey={activeTab}
      onSelect={onSelect}
      user={<UserButton className="tw:rounded" size="icon" />}
    >
      {children}
    </ReviewLayout>
  );
};
