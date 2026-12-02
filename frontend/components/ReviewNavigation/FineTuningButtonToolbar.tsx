import { isEnabled, WritingTask } from "#lib/WritingTask";
import { FC } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { ReviewButtonToolbar } from "./ReviewButtonToolbar";
import { type ButtonProps } from "react-bootstrap";
import { Translation } from "react-i18next";
import { ToolButton } from "#components/ToolButton/ToolButton.tsx";
import ParagraphClarityIcon from "#assets/icons/paragraph_clarity_icon.svg?react";
import ProfessionalToneIcon from "#assets/icons/professional_tone_icon.svg?react";
import SentenceDensityIcon from "#assets/icons/sentence_density_icon.svg?react";
import SourcesIcon from "#assets/icons/sources_icon.svg?react";

/** Button component for selecting the Paragraph Clarity tool. */
const ParagraphClarityButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:paragraph_clarity.title")}
          tooltip={t("instructions:paragraph_clarity_scope_note")}
          icon={<ParagraphClarityIcon />}
        />
      )}
    </Translation>
  );
};

/** Button component for selecting the Professional Tone tool. */
const ProfessionalToneButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:professional_tone.title")}
          tooltip={t("instructions:professional_tone_scope_note")}
          icon={<ProfessionalToneIcon />}
        />
      )}
    </Translation>
  );
};

/** Button component for selecting the Sentences tool. */
const SentencesButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("sentences.title")}
          tooltip={t("sentence_density_scope_note")}
          icon={<SentenceDensityIcon />}
        />
      )}
    </Translation>
  );
};

const SourcesButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:sources.title")}
          tooltip={t("instructions:sources_scope_note")}
          icon={<SourcesIcon />}
        />
      )}
    </Translation>
  );
};

export type FineTuningTool =
  "paragraph_clarity" | "sentence_clarity" | "professional_tone" | "sources";

export const FineTuningButtonToolbar: FC<{
  activeTool: FineTuningTool | null;
  onSelect: (key: FineTuningTool) => void;
  task?: Optional<WritingTask>;
  enabled?: string[];
}> = ({
  activeTool,
  onSelect,
  task,
  enabled = [
    "paragraph_clarity",
    "sentence_density",
    "professional_tone",
    "sources",
  ],
}) => {
  const { settings } = usePageContext();
  if (enabled.includes("*")) {
    enabled = [
      "paragraph_clarity",
      "sentence_density",
      "professional_tone",
      "sources",
    ];
  }
  return (
    <ReviewButtonToolbar>
      {settings?.paragraph_clarity &&
      (!task || isEnabled(task, "paragraph_clarity")) ? (
        <ParagraphClarityButton
          disabled={enabled?.includes("paragraph_clarity") === false}
          active={activeTool === "paragraph_clarity"}
          onClick={() => onSelect("paragraph_clarity")}
        />
      ) : null}
      {settings?.sentence_density &&
      (!task || isEnabled(task, "sentence_density")) ? (
        <SentencesButton
          disabled={enabled?.includes("sentence_density") === false}
          active={activeTool === "sentence_clarity"}
          onClick={() => onSelect("sentence_clarity")}
        />
      ) : null}
      {settings?.professional_tone &&
      (!task || isEnabled(task, "professional_tone")) ? (
        <ProfessionalToneButton
          disabled={enabled?.includes("professional_tone") === false}
          active={activeTool === "professional_tone"}
          onClick={() => onSelect("professional_tone")}
        />
      ) : null}
      {settings?.sources && (!task || isEnabled(task, "sources")) ? (
        <SourcesButton
          disabled={enabled?.includes("sources") === false}
          active={activeTool === "sources"}
          onClick={() => onSelect("sources")}
        />
      ) : null}
    </ReviewButtonToolbar>
  );
};
