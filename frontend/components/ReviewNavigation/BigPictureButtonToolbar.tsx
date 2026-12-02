import ExpectationsIcon from "#assets/icons/expectations_icon.svg?react";
import LogicalFlowIcon from "#assets/icons/global_coherence_icon.svg?react";
import LinesOfArgumentsIcon from "#assets/icons/list_arguments_icon.svg?react";
import ProminentTopicsIcon from "#assets/icons/list_key_ideas_icon.svg?react";
import TopicalProgressionIcon from "#assets/icons/topical_progression_icon.svg?react";
import { ToolButton } from "#components/ToolButton/ToolButton.tsx";
import { isEnabled, WritingTask } from "#lib/WritingTask";
import { FC } from "react";
import { type ButtonProps, Tooltip } from "react-bootstrap";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import { Translation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";
import { ReviewButtonToolbar } from "./ReviewButtonToolbar";

/** Button component to use for selecting the Content Expectations tool. */
const ExpectationsButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("expectations.title")}
          tooltip={t("instructions:expectations_scope_note")}
          icon={<ExpectationsIcon />}
        />
      )}
    </Translation>
  );
};

/** Button component for selecting the Lines Of Arguments tool. */
const LinesOfArgumentsButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:lines_of_arguments.title")}
          tooltip={t("instructions:lines_of_arguments_scope_note")}
          icon={<LinesOfArgumentsIcon />}
        />
      )}
    </Translation>
  );
};

/** Button component for selecting the Logical Flow tool. */
const LogicalFlowButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:logical_flow.title")}
          tooltip={t("instructions:logical_flow_scope_note")}
          icon={<LogicalFlowIcon />}
        />
      )}
    </Translation>
  );
};

/** Button component for selecting the Prominent Topics tool. */
const ProminentTopicsButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:prominent_topics.title")}
          tooltip={t("instructions:prominent_topics_scope_note")}
          icon={<ProminentTopicsIcon />}
        />
      )}
    </Translation>
  );
};

/** Button component for selecting the Topical Progression tool. */
const TopicalProgressionButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:organization.title")}
          tooltip={t("instructions:term_matrix_scope_note")}
          icon={<TopicalProgressionIcon />}
        />
      )}
    </Translation>
  );
};

export type BigPictureTool =
  | "expectations"
  | "lines_of_arguments"
  | "logical_flow"
  | "prominent_topics"
  | "topical_progression"; // as "term_matrix" in WTD

export const BigPictureButtonToolbar: FC<{
  activeTool: BigPictureTool | null;
  onSelect: (key: BigPictureTool) => void;
  task?: Optional<WritingTask>;
  enabled?: string[];
}> = ({
  activeTool,
  onSelect,
  task,
  enabled = ["expectations", "logical_flow", "prominent_topics", "term_matrix"],
}) => {
  const { settings } = usePageContext();
  if (enabled.includes("*")) {
    enabled = [
      "expectations",
      "lines_of_arguments",
      "logical_flow",
      "prominent_topics",
      "term_matrix",
    ];
  }
  return (
    <ReviewButtonToolbar>
      {settings?.expectations && (!task || isEnabled(task, "expectations")) ? (
        !task && enabled?.includes("expectations") ? (
          <OverlayTrigger
            placement="bottom"
            overlay={
              <Tooltip>
                <Translation ns={["review", "instructions"]}>
                  {(t) => (
                    <>
                      {t("instructions:expectations_scope_note")}
                      <hr />
                      {t("review:expectations.no_writing_task_tooltip")}
                    </>
                  )}
                </Translation>
              </Tooltip>
            }
          >
            {/* div required to get tooltip overlay to work. */}
            <div>
              <ExpectationsButton disabled={true} />
            </div>
          </OverlayTrigger>
        ) : (
          <ExpectationsButton
            active={activeTool === "expectations"}
            disabled={enabled?.includes("expectations") === false}
            onClick={() => onSelect("expectations")}
          />
        )
      ) : null}
      {settings?.prominent_topics &&
      (!task || isEnabled(task, "prominent_topics")) ? (
        <ProminentTopicsButton
          disabled={enabled?.includes("prominent_topics") === false}
          active={activeTool === "prominent_topics"}
          onClick={() => onSelect("prominent_topics")}
        />
      ) : null}
      {settings?.lines_of_arguments && isEnabled(task, "lines_of_arguments") ? (
        <LinesOfArgumentsButton
          disabled={enabled?.includes("lines_of_arguments") === false}
          active={activeTool === "lines_of_arguments"}
          onClick={() => onSelect("lines_of_arguments")}
        />
      ) : null}
      {settings?.logical_flow && (!task || isEnabled(task, "logical_flow")) ? (
        <LogicalFlowButton
          disabled={enabled?.includes("logical_flow") === false}
          active={activeTool === "logical_flow"}
          onClick={() => onSelect("logical_flow")}
        />
      ) : null}
      {settings?.term_matrix && (!task || isEnabled(task, "term_matrix")) ? (
        <TopicalProgressionButton
          disabled={enabled?.includes("term_matrix") === false}
          active={activeTool === "topical_progression"}
          onClick={() => onSelect("topical_progression")}
        />
      ) : null}
    </ReviewButtonToolbar>
  );
};
