import { ParagraphClarityData } from "#/lib/ReviewResponse";
import Icon from "#assets/icons/paragraph_clarity_icon.svg?react";
import { useFileText } from "#components/FileUpload/FileTextContext.tsx";
import { useWritingTask } from "#components/WritingTaskContext/WritingTaskContext.tsx";
import {
  createContext,
  type FC,
  type HTMLProps,
  use,
  useEffect,
  useId,
} from "react";
import { Accordion, type ButtonProps } from "react-bootstrap";
import { Translation, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";
import { AlertIcon } from "../AlertIcon/AlertIcon";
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

export const ParagraphClarityContext = createContext<
  ReviewDataContext<ParagraphClarityData>
>({ review: null, pending: false });
export const ParagraphClarityReviewProvider: FC<{
  children: React.ReactNode;
  fetchFunction: ReviewFetch<ParagraphClarityData>;
}> = ({ children, fetchFunction }) => {
  const { review, pending, taggedDocument, mutation } =
    useReview<ParagraphClarityData>("paragraph_clarity", fetchFunction);
  return (
    <ParagraphClarityContext
      value={{ review, pending, taggedDocument, mutation }}
    >
      {children}
    </ParagraphClarityContext>
  );
};

/** Button component for selecting the Paragraph Clarity tool. */
export const ParagraphClarityButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:paragraph_clarity.title")}
          tooltip={t("instructions:paragraph_clarity_scope_note")}
          icon={<Icon />}
        />
      )}
    </Translation>
  );
};

/** Paragraph Clarity review tool component. */
export const ParagraphClarity: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const {
    urlParsed: { searchOriginal },
  } = usePageContext();
  const searchParams = searchOriginal || "";
  const [document] = useFileText();
  const [{ task: writing_task }] = useWritingTask();
  const { review, pending, taggedDocument, mutation } = use(
    ParagraphClarityContext
  );
  const mutate = mutation?.mutate;
  const { t } = useTranslation("review");
  const id = useId();
  const dispatch = useReviewDispatch();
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
      title={t("paragraph_clarity.title")}
      instructionsKey={"paragraph_clarity"}
      errorMessage={t("paragraph_clarity.error")}
      review={review}
      isPending={pending}
      {...props}
    >
      <section>
        <header>
          <h5 className="text-primary">{t("insights")}</h5>
          <Translation ns="instructions">
            {(t) => <p>{t("paragraph_clarity_insights")}</p>}
          </Translation>
        </header>
        {review && "response" in review && review.response.length ? (
          <Accordion>
            {review.response.map(
              ({ issue, suggestion, sent_ids, para_id }, i) => (
                <Accordion.Item
                  key={`${id}-${JSON.stringify({ issue, suggestion, sent_ids, para_id })}`}
                  eventKey={`${id}-${i}`}
                >
                  <Accordion.Header className="accordion-header-highlight">
                    <div className="flex-grow-1">
                      <h6 className="d-inline">
                        {t("paragraph_clarity.issue")}
                      </h6>{" "}
                      <span>{issue}</span>
                    </div>
                    <AlertIcon
                      show={sent_ids.length === 0 && !para_id}
                      message={t("logical_flow.no_sentences")}
                    />
                  </Accordion.Header>
                  <Accordion.Body
                    onEntered={() =>
                      dispatch({
                        type: "set",
                        sentences: [sent_ids],
                        paragraphs: [para_id],
                      })
                    }
                    onExit={() => dispatch({ type: "unset" })}
                  >
                    <h6 className="d-inline">
                      {t("paragraph_clarity.suggestion")}
                    </h6>{" "}
                    <p className="d-inline">{suggestion}</p>
                  </Accordion.Body>
                </Accordion.Item>
              )
            )}
          </Accordion>
        ) : (
          <div className="alert alert-info">{t("paragraph_clarity.null")}</div>
        )}
      </section>
    </ReviewToolCard>
  );
};
