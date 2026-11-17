import {
  FineTuningButtonToolbar,
  FineTuningTool,
} from "#components/ReviewNavigation/FineTuningButtonToolbar.tsx";
import { useReviewToolContext } from "#components/ReviewNavigation/ReviewToolContextProvider.tsx";
import { FC, ReactNode } from "react";
import { useData } from "vike-react/useData";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";
import { Data } from "../../../+data";
import { useFileText } from "#components/FileUpload/FileTextContext.tsx";

export const Layout: FC<{ children: ReactNode }> = ({ children }) => {
  const { routeParams, urlPathname } = usePageContext();
  const [document] = useFileText();
  const [, setReviewToolContext] = useReviewToolContext();
  const { task } = useData<Data>();
  const id = routeParams.id as string;
  const match = urlPathname.match(
    /\/myprose\/[^/]+\/review\/fine_tuning\/([^/]+)/
  );
  const activeTool = (match?.at(1) as FineTuningTool) ?? null;
  const onSelect = (key: FineTuningTool) => {
    if (key === activeTool) {
      setReviewToolContext({ fine_tuning: null });
      navigate(`/myprose/${id}/review/fine_tuning`);
    } else {
      setReviewToolContext({ fine_tuning: key });
      navigate(`/myprose/${id}/review/fine_tuning/${key}`);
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
