import { Alert, AlertDescription, AlertTitle } from "#components/ui/alert.tsx";
import { useTranslation } from "react-i18next";

/** Filler page to make sure guard function works as expected. */
export const Page = () => {
  const { t } = useTranslation("admin");
  return (
    <Alert variant="destructive" className="tw:mt-3 tw:mx-auto tw:max-w-2xl">
      <AlertTitle>{t("genlink.404.title")}</AlertTitle>
      <AlertDescription>{t("genlink.404.description")}</AlertDescription>
      <a href="/admin/genlink">{t("genlink.404.action")}</a>
    </Alert>
  );
};
