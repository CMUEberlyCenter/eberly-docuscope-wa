import {
  BigPictureButtonToolbar,
  BigPictureTool,
} from "#components/ReviewNavigation/BigPictureButtonToolbar";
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
    /\/myprose\/[^/]+\/review\/big_picture\/([^/]+)/
  );
  const activeTool = (match?.at(1) as BigPictureTool) ?? null;
  const onSelect = (key: BigPictureTool) => {
    if (key === activeTool) {
      setReviewToolContext({ big_picture: null });
      navigate(`/myprose/${id}/review/big_picture`);
    } else {
      setReviewToolContext({ big_picture: key });
      navigate(`/myprose/${id}/review/big_picture/${key}`);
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
