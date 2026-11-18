import { LogicalFlowData } from "#/lib/ReviewResponse";
import Icon from "#assets/icons/global_coherence_icon.svg?react";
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

export const LogicalFlowContext = createContext<
  ReviewDataContext<LogicalFlowData>
>({ review: null, pending: false });
export const LogicalFlowReviewProvider: FC<{
  children: React.ReactNode;
  fetchFunction: ReviewFetch<LogicalFlowData>;
}> = ({ children, fetchFunction }) => {
  const review = useReview<LogicalFlowData>("logical_flow", fetchFunction);
  return <LogicalFlowContext value={review}>{children}</LogicalFlowContext>;
};

/** Button component for selecting the Logical Flow tool. */
export const LogicalFlowButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:logical_flow.title")}
          tooltip={t("instructions:logical_flow_scope_note")}
          icon={<Icon />}
        />
      )}
    </Translation>
  );
};

/** Logical Flow review tool component. */
export const LogicalFlow: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const {
    urlParsed: { searchOriginal },
  } = usePageContext();
  const searchParams = searchOriginal || "";
  const [document] = useFileText();
  const [{ task: writing_task }] = useWritingTask();
  const { review, pending, taggedDocument, mutation } = use(LogicalFlowContext);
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
      title={t("logical_flow.title")}
      instructionsKey={"logical_flow"}
      errorMessage={t("logical_flow.error")}
      review={review}
      isPending={pending}
      {...props}
    >
      {review && "response" in review ? (
        <section>
          <header>
            <h5 className="text-primary">{t("insights")}</h5>
            <Translation ns="instructions">
              {(t) => <p>{t("logical_flow_insights")}</p>}
            </Translation>
          </header>
          {review.response.length === 0 ? (
            <div className="alert alert-info">{t("logical_flow.null")}</div>
          ) : (
            <Accordion>
              {review.response.map(
                ({ issue, suggestion, sent_ids, para_ids }, i) => (
                  <Accordion.Item
                    key={`${id}-${JSON.stringify({ issue, suggestion, sent_ids, para_ids })}`}
                    eventKey={`${id}-${i}`}
                  >
                    <Accordion.Header className="accordion-header-highlight">
                      <div className="flex-grow-1">
                        <h6 className="d-inline">{t("logical_flow.issue")}</h6>{" "}
                        <span>{issue}</span>
                      </div>
                      <AlertIcon
                        show={sent_ids.length + para_ids.length === 0}
                        message={t("logical_flow.no_sentences")}
                      />
                    </Accordion.Header>
                    <Accordion.Body
                      onEntered={() =>
                        dispatch({
                          type: "set",
                          sentences: [sent_ids],
                          paragraphs: para_ids,
                        })
                      }
                      onExit={() => dispatch({ type: "unset" })}
                    >
                      <h6 className="d-inline">
                        {t("logical_flow.suggestion")}
                      </h6>{" "}
                      <p className="d-inline">{suggestion}</p>
                    </Accordion.Body>
                  </Accordion.Item>
                )
              )}
            </Accordion>
          )}
        </section>
      ) : null}
    </ReviewToolCard>
  );
};
