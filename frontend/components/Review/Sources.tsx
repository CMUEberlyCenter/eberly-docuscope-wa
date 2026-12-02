import { SourcesData } from "#/lib/ReviewResponse";
import { AlertIcon } from "#components/AlertIcon/AlertIcon";
import { createContext, use, type FC, type HTMLProps } from "react";
import { Accordion, Alert } from "react-bootstrap";
import { Translation, useTranslation } from "react-i18next";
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

export const SourcesContext = createContext<ReviewDataContext<SourcesData>>({
  review: null,
  pending: false,
});
export const SourcesReviewProvider: FC<{
  children: React.ReactNode;
  fetchFunction: ReviewFetch<SourcesData>;
}> = ({ children, fetchFunction }) => {
  const { review, pending, taggedDocument, mutation } = useReview<SourcesData>(
    "sources",
    fetchFunction
  );
  return (
    <SourcesContext value={{ review, pending, taggedDocument, mutation }}>
      {children}
    </SourcesContext>
  );
};

/** Sources review tool component. */
export const Sources: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const { review, pending, taggedDocument, mutation } = use(SourcesContext);
  const dispatch = useReviewDispatch();
  const { t } = useTranslation("review");
  useTaggedReviewDocument(taggedDocument);
  useReviewDocument(mutation?.mutate);
  return (
    <ReviewToolCard
      title={t("sources.title")}
      instructionsKey={"sources"}
      errorMessage={t("sources.error")}
      review={review}
      isPending={pending}
      {...props}
    >
      {review && "response" in review ? (
        <section>
          <header>
            <h5 className="text-primary">{t("insights")}</h5>
            <Translation ns="instructions">
              {(t) => <p>{t("sources_insights")}</p>}
            </Translation>
          </header>
          {review.response.length <= 0 ? (
            <Alert variant="info">{t("sources.no_issues")}</Alert>
          ) : (
            <Accordion>
              {review.response.map(({ issue, suggestion, sent_ids }, i) => (
                <Accordion.Item
                  key={JSON.stringify({ issue, suggestion, sent_ids })}
                  eventKey={`sources-issues-${i}`}
                >
                  <Accordion.Header className="accordion-header-highlight">
                    <div>
                      <h6 className="d-inline">{t("sources.issue")}</h6>{" "}
                      <p className="d-inline">{issue}</p>
                    </div>
                    <AlertIcon
                      message={t("sources.no_sentences")}
                      show={sent_ids.length <= 0}
                    />
                  </Accordion.Header>
                  <Accordion.Body
                    onEntered={() =>
                      dispatch({
                        type: "set",
                        sentences: [sent_ids],
                      })
                    }
                    onExit={() => dispatch({ type: "unset" })}
                  >
                    <h6 className="d-inline">{t("sources.suggestion")}</h6>{" "}
                    <p className="d-inline">{suggestion}</p>
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          )}
        </section>
      ) : null}
    </ReviewToolCard>
  );
};
