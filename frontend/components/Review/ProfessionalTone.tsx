import {
  ProfessionalToneData,
  type ProfessionalToneOutput,
} from "#/lib/ReviewResponse";
import Icon from "#assets/icons/professional_tone_icon.svg?react";
import { useFileText } from "#components/FileUpload/FileTextContext.tsx";
import { useWritingTask } from "#components/WritingTaskContext/WritingTaskContext.tsx";
import {
  createContext,
  type FC,
  type HTMLProps,
  use,
  useCallback,
  useEffect,
  useId,
  useState,
} from "react";
import {
  Accordion,
  type AccordionProps,
  Alert,
  type ButtonProps,
} from "react-bootstrap";
import {
  AccordionEventKey,
  AccordionSelectCallback,
} from "react-bootstrap/AccordionContext";
import { Translation, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";
import {
  ReviewToolCard,
  useReviewDispatch,
} from "../ReviewContext/ReviewContext";
import {
  ReviewDataContext,
  ReviewFetch,
  useReview,
} from "../ReviewContext/createReviewDataContext";
import { ToolButton } from "../ToolButton/ToolButton";

export const ProfessionalToneContext = createContext<
  ReviewDataContext<ProfessionalToneData>
>({ review: null, pending: false });
export const ProfessionalToneReviewProvider: FC<{
  children: React.ReactNode;
  fetchFunction: ReviewFetch<ProfessionalToneData>;
}> = ({ children, fetchFunction }) => {
  const { review, pending, taggedDocument, mutation } =
    useReview<ProfessionalToneData>("professional_tone", fetchFunction);
  return (
    <ProfessionalToneContext
      value={{ review, pending, taggedDocument, mutation }}
    >
      {children}
    </ProfessionalToneContext>
  );
};

/** Button component for selecting the Professional Tone tool. */
export const ProfessionalToneButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:professional_tone.title")}
          tooltip={t("instructions:professional_tone_scope_note")}
          icon={<Icon />}
        />
      )}
    </Translation>
  );
};

/** Component for displaying sentence tone issues. */
const SentenceToneIssues: FC<
  AccordionProps & { issues: ProfessionalToneOutput }
> = ({ issues, ...props }) => {
  const dispatch = useReviewDispatch();
  const id = useId();
  const { t } = useTranslation("review");

  if (issues.length <= 0) {
    return <Alert variant="info">{t("professional_tone.null")}</Alert>;
  }
  return (
    <Accordion {...props}>
      {issues.map(({ text, sent_id, issue, suggestion }, i) => (
        <Accordion.Item
          key={`${id}-${JSON.stringify({ text, sent_id, issue, suggestion })}`}
          eventKey={`${id}-${i}`}
        >
          <Accordion.Header className="accordion-header-highlight">
            <span>
              <h6 className="d-inline">{t("professional_tone.text")}</h6>{" "}
              <q>{text}</q>
            </span>
          </Accordion.Header>
          <Accordion.Body
            className="p-0 pb-3"
            onEntered={() =>
              dispatch({
                type: "set",
                sentences: [[sent_id]],
              })
            }
            onExit={() => dispatch({ type: "unset" })}
          >
            <div className="highlight highlight-0 p-3">
              <h6 className="d-inline">{t("professional_tone.issue")}</h6>{" "}
              <p className="d-inline">{issue}</p>
            </div>
            <div className="p-3 pb-0">
              <h6 className="d-inline">{t("professional_tone.suggestion")}</h6>{" "}
              <p className="d-inline">{suggestion}</p>
            </div>
          </Accordion.Body>
        </Accordion.Item>
      ))}
    </Accordion>
  );
};

/** Professional Tone review tool component. */
export const ProfessionalTone: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const {
    urlParsed: { searchOriginal },
  } = usePageContext();
  const searchParams = searchOriginal || "";
  const { review, pending, taggedDocument, mutation } = use(
    ProfessionalToneContext
  );
  const mutate = mutation?.mutate;
  const [document] = useFileText();
  const [{ task: writing_task }] = useWritingTask();
  const { t } = useTranslation("review");
  const dispatch = useReviewDispatch();
  const [current, setCurrent] = useState<AccordionEventKey>(null);
  const onSelect: AccordionSelectCallback = useCallback(
    (eventKey: AccordionEventKey) => {
      setCurrent(eventKey);
    },
    []
  );
  useEffect(() => {
    if (taggedDocument) {
      dispatch({ type: "update", sentences: taggedDocument });
    }
  }, [taggedDocument, dispatch]);
  useEffect(() => {
    if (document) {
      mutate?.({ document, writing_task });
    } else {
      navigate(`..${searchParams}`);
    }
    return () => {
      if (mutate) {
        dispatch({ type: "unset" });
        dispatch({ type: "remove" });
      }
    };
  }, [document, mutate, writing_task, dispatch, searchParams]);

  return (
    <ReviewToolCard
      title={t("professional_tone.title")}
      instructionsKey={"professional_tone"}
      errorMessage={t("professional_tone.error")}
      review={review}
      isPending={pending}
      {...props}
    >
      {review && "response" in review ? (
        <section>
          <header>
            <h5 className="text-primary">{t("insights")}</h5>
            <Translation ns="instructions">
              {(t) => <p>{t("professional_tone_insights")}</p>}
            </Translation>
          </header>
          <section>
            <h5>{t("professional_tone.confidence")}</h5>
            <SentenceToneIssues
              activeKey={current}
              onSelect={onSelect}
              issues={review.response.filter(
                ({ tone_type }) => tone_type === "confidence"
              )}
            />
          </section>
          <section>
            <h5>{t("professional_tone.subjectivity")}</h5>
            <SentenceToneIssues
              activeKey={current}
              onSelect={onSelect}
              issues={review.response.filter(({ tone_type }) =>
                ["subjective", "subjectivity"].includes(tone_type)
              )}
            />
          </section>
          <section>
            <h5>{t("professional_tone.sentiment")}</h5>
            <SentenceToneIssues
              activeKey={current}
              onSelect={onSelect}
              issues={review.response.filter(
                ({ tone_type }) => tone_type === "emotional"
              )}
            />
          </section>
        </section>
      ) : null}
    </ReviewToolCard>
  );
};
