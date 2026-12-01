import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#components/ui/dialog.tsx";
import { type FC, type HTMLProps, useMemo } from "react";
import { Translation } from "react-i18next";
import { Logo } from "../Logo/Logo";
import { useWritingTask } from "../WritingTaskContext/WritingTaskContext";

const KeyValueItem: FC<{ label: string; value: string }> = ({
  label,
  value,
}) => {
  return (
    <div className="tw:grid tw:grid-cols-1 tw:gap-1 tw:py-1 tw:sm:grid-cols-3 tw:sm:gap-4">
      <dt className="tw:font-medium tw:text-gray-900">{label}</dt>
      <dd className="tw:text-gray-700 tw:sm:col-span-2">{value}</dd>
    </div>
  );
};

type AnchorProps = HTMLProps<HTMLAnchorElement>;
/** About link button component that triggers the About modal. */
export const About: FC<AnchorProps> = (props) => {
  const version = __APP_VERSION__;
  const build_date = useMemo(() => new Date(__BUILD_DATE__), []);
  const [{ task }] = useWritingTask();

  return (
    <Translation>
      {(t) => (
        <Dialog>
          <DialogTrigger
            render={
              <a href="#" {...props}>
                {t("about.title")}
              </a>
            }
          />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {t("about.title")} <Logo />
              </DialogTitle>
            </DialogHeader>
            <div className="tw:overflow-y-auto">
              <dl>
                <dt>{t("about.overview")}</dt>
                <dd>
                  <a
                    href="https://www.cmu.edu/dietrich/english/research-and-publications/myprose.html"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {t("about.project_link_title")}
                  </a>
                </dd>
                <dt>{t("about.build")}</dt>
                <dd>
                  {t("about.version", {
                    version,
                    date: build_date.toLocaleString(),
                  })}
                </dd>
                {task && (
                  <>
                    <dt>{t("about.task")}</dt>
                    <dd>
                      <dl className="tw:mx-3 tw:divide-y tw:divide-gray-200">
                        <KeyValueItem
                          label={t("about.task_name")}
                          value={task.info.name}
                        />
                        <KeyValueItem
                          label={t("about.task_version")}
                          value={task?.info.version ?? "-"}
                        />
                        <KeyValueItem
                          label={t("about.task_copyright")}
                          value={task?.info.copyright ?? "-"}
                        />
                      </dl>
                    </dd>
                  </>
                )}
                <dt>{t("about.acknowledgements.title")}</dt>
                <dd>{t("about.acknowledgements.content")}</dd>
              </dl>
              <p>
                <a
                  href="https://cmu.edu/"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {t("about.cmu")}
                </a>
              </p>
              <p>
                <a
                  href="https://www.cmu.edu/simon/"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {t("about.simon")}
                </a>
              </p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Translation>
  );
};
