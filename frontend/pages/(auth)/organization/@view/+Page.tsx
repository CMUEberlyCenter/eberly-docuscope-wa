import { Organization } from "#components/auth/organization/organization.tsx";
import { usePageContext } from "vike-react/usePageContext";

export const Page = () => {
  const {
    routeParams: { view },
  } = usePageContext();
  return <Organization path={view} />;
};
