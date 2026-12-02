import { ParagraphClarityData } from "#/lib/ReviewResponse";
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

/** Paragraph Clarity review tool component. */
export const ParagraphClarity: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const { review, pending, taggedDocument, mutation } = use(
    ParagraphClarityContext
  );
  const { t } = useTranslation("review");
  const id = useId();
  const dispatch = useReviewDispatch();
  useTaggedReviewDocument(taggedDocument);
  useReviewDocument(mutation?.mutate);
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
