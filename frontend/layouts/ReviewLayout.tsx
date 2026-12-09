import {
  ReviewToolCategoryNav,
  ToolCategory,
} from "#components/ReviewNavigation/ReviewToolCategoryNav.tsx";
import { UserTextView } from "#components/UserTextView/UserTextView";
import { FC, ReactNode } from "react";
import { Translation } from "react-i18next";
import { SplitLayout } from "./SplitLayout";
import { ToolLayout } from "./ToolLayout";

export const ReviewLayout: FC<{
  children: ReactNode;
  user?: ReactNode;
  activeKey: ToolCategory;
  onSelect: (key: string | null) => void;
}> = ({ children, user, activeKey, onSelect }) => (
  <SplitLayout>
    <UserTextView className="tw:my-1" />
    <Translation ns={"review"}>
      {(t) => (
        <ToolLayout stage={t("title")} user={user}>
          <ReviewToolCategoryNav activeKey={activeKey} onSelect={onSelect} />
          <div className="tw:h-full tw:flex tw:flex-col tw:overflow-auto">
            {children}
          </div>
        </ToolLayout>
      )}
    </Translation>
  </SplitLayout>
);
