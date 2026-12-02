import { LogicalFlowData } from "#/lib/ReviewResponse";
import { createContext, type FC, type HTMLProps, use, useId } from "react";
import { Accordion } from "react-bootstrap";
import { Translation, useTranslation } from "react-i18next";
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
import {
  useReviewDocument,
  useTaggedReviewDocument,
} from "../ReviewContext/useReviewLifecycle";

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

/** Logical Flow review tool component. */
export const LogicalFlow: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const { review, pending, taggedDocument, mutation } = use(LogicalFlowContext);
  const { t } = useTranslation("review");
  const id = useId();
  const dispatch = useReviewDispatch();
  useTaggedReviewDocument(taggedDocument);
  useReviewDocument(mutation?.mutate);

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
