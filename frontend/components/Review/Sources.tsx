import { SourcesData } from "#/lib/ReviewResponse";
import Icon from "#assets/icons/sources_icon.svg?react";
import { AlertIcon } from "#components/AlertIcon/AlertIcon";
import { useFileText } from "#components/FileUpload/FileTextContext.tsx";
import { ToolButton } from "#components/ToolButton/ToolButton";
import { useWritingTask } from "#components/WritingTaskContext/WritingTaskContext.tsx";
import { createContext, use, useEffect, type FC, type HTMLProps } from "react";
import { Accordion, Alert, ButtonProps } from "react-bootstrap";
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

export const SourcesButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:sources.title")}
          tooltip={t("instructions:sources_scope_note")}
          icon={<Icon />}
        />
      )}
    </Translation>
  );
};

/** Sources review tool component. */
export const Sources: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const { review, pending, taggedDocument, mutation } = use(SourcesContext);
  const {
    urlParsed: { searchOriginal },
  } = usePageContext();
  const searchParams = searchOriginal || "";
  const { mutate } = mutation ?? {};
  const [document] = useFileText();
  const [{ task: writing_task }] = useWritingTask();
  const dispatch = useReviewDispatch();
  const { t } = useTranslation("review");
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
