import {
  FineTuningButtonToolbar,
  FineTuningTool,
} from "#components/ReviewNavigation/FineTuningButtonToolbar";
import { useReviewToolContext } from "#components/ReviewNavigation/ReviewToolContextProvider.tsx";
import { FC, ReactNode } from "react";
import { useData } from "vike-react/useData";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";
import { Data } from "../+data";

export const Layout: FC<{ children: ReactNode }> = ({ children }) => {
  const { routeParams, urlPathname } = usePageContext();
  const [, setReviewToolContext] = useReviewToolContext();
  const { task, tool_config } = useData<Data>();
  const id = routeParams.id as string;
  const match = urlPathname.match(/\/snapshot\/[^/]+\/fine_tuning\/([^/]+)/);
  const activeTool = (match?.at(1) as FineTuningTool) ?? null;
  const onSelect = (key: string) => {
    if (key === activeTool) {
      setReviewToolContext({ fine_tuning: null });
      navigate(`/snapshot/${id}/fine_tuning`);
    } else {
      setReviewToolContext({ fine_tuning: key });
      navigate(`/snapshot/${id}/fine_tuning/${key}`);
    }
  };

  return (
    <div className="h-100 d-flex flex-column overflow-auto">
      <FineTuningButtonToolbar
        activeTool={activeTool}
        onSelect={onSelect}
        task={task}
        enabled={tool_config}
      />
      {children}
    </div>
  );
};
