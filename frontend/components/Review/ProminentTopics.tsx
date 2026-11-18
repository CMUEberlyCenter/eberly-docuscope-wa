import { ProminentTopicsData } from "#/lib/ReviewResponse";
import Icon from "#assets/icons/list_key_ideas_icon.svg?react";
import { useFileText } from "#components/FileUpload/FileTextContext.tsx";
import { useWritingTask } from "#components/WritingTaskContext/WritingTaskContext.tsx";
import classNames from "classnames";
import {
  createContext,
  type FC,
  type HTMLProps,
  use,
  useEffect,
  useState,
} from "react";
import { Accordion, Alert, type ButtonProps } from "react-bootstrap";
import type { AccordionEventKey } from "react-bootstrap/AccordionContext";
import { Translation, useTranslation } from "react-i18next";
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
import { usePageContext } from "vike-react/usePageContext";

export const ProminentTopicsContext = createContext<
  ReviewDataContext<ProminentTopicsData>
>({ review: null, pending: true });
export const ProminentTopicsReviewProvider: FC<{
  children: React.ReactNode;
  fetchFunction: ReviewFetch<ProminentTopicsData>;
}> = ({ children, fetchFunction }) => {
  const { review, pending, taggedDocument, mutation } =
    useReview<ProminentTopicsData>("prominent_topics", fetchFunction);
  return (
    <ProminentTopicsContext
      value={{ review, pending, taggedDocument, mutation }}
    >
      {children}
    </ProminentTopicsContext>
  );
};

/** Button component for selecting the Prominent Topics tool. */
export const ProminentTopicsButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:prominent_topics.title")}
          tooltip={t("instructions:prominent_topics_scope_note")}
          icon={<Icon />}
        />
      )}
    </Translation>
  );
};

/** Component for displaying results of Key Ideas review results. */
export const ProminentTopics: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const {
    urlParsed: { searchOriginal },
  } = usePageContext();
  const searchParams = searchOriginal || "";
  const { review, pending, taggedDocument, mutation } = use(
    ProminentTopicsContext
  );
  const mutate = mutation?.mutate;
  const [document] = useFileText();
  const [{ task: writing_task }] = useWritingTask();
  const { t } = useTranslation("review");
  const dispatch = useReviewDispatch();
  const [current, setCurrent] = useState<AccordionEventKey>(null);
  useEffect(() => {
    if (taggedDocument) {
      dispatch({ type: "update", sentences: taggedDocument });
    }
  }, [taggedDocument, dispatch]);
  useEffect(() => {
    if (
      !current &&
      review &&
      "response" in review &&
      review?.response?.sent_ids
    ) {
      dispatch({ type: "set", sentences: [review.response.sent_ids ?? []] });
    }
  }, [current, review, dispatch]);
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
      title={t("prominent_topics.title")}
      instructionsKey={"prominent_topics"}
      errorMessage={t("prominent_topics.error")}
      review={review}
      isPending={pending}
      {...props}
    >
      {review && "response" in review ? (
        <section>
          <header>
            <h5 className="text-primary">{t("insights")}</h5>
            <Translation ns="instructions">
              {(t) => <p>{t("prominent_topics_insights")}</p>}
            </Translation>
          </header>
          {review.response.main_idea ? (
            <div>
              <h6 className="d-inline">{t("prominent_topics.main_idea")}</h6>{" "}
              <p
                className={classNames(
                  "d-inline",
                  !current ? "highlight highlight-0" : ""
                )}
              >
                {review.response.main_idea}
              </p>
            </div>
          ) : null}
          {review.response.strategies?.length ? (
            <div className="mt-3">
              <h6>{t("prominent_topics.strategies")}</h6>
              <ul>
                {review.response.strategies.map((strategy) => (
                  <li key={`strategy-${strategy}`}>{strategy}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {review.response.topics.length ? (
            <Accordion
              onSelect={(eventKey, _event) => setCurrent(eventKey)}
              activeKey={current}
            >
              {review.response.topics.map(
                (
                  {
                    topic,
                    techniques,
                    topic_sents_ids,
                    elaboration_sents_ids,
                    suggestion,
                    impact,
                  },
                  i
                ) => (
                  <Accordion.Item
                    key={`topic-${JSON.stringify({ topic, techniques, topic_sents_ids, elaboration_sents_ids, suggestion, impact })}`}
                    eventKey={`topic-${i}`}
                  >
                    <Accordion.Header className="accordion-header-highlight">
                      <div className="flex-grow-1">
                        <h6 className="d-inline">
                          {t("prominent_topics.idea")}
                        </h6>{" "}
                        <span>{topic}</span>
                      </div>
                      <AlertIcon
                        show={
                          topic_sents_ids.length +
                            elaboration_sents_ids.length ===
                          0
                        }
                        message={t("prominent_topics.no_sentences")}
                      />
                    </Accordion.Header>
                    <Accordion.Body
                      className="p-0 pb-3"
                      onEntered={() =>
                        dispatch({
                          type: "set",
                          sentences: [topic_sents_ids, elaboration_sents_ids],
                        })
                      }
                      onExit={() => dispatch({ type: "unset" })}
                    >
                      {techniques?.length ? (
                        <div
                          className={classNames(
                            "pt-3 px-3 pb-0",
                            elaboration_sents_ids.length
                              ? "highlight highlight-1"
                              : ""
                          )}
                        >
                          <h6>{t("prominent_topics.elaborations")}</h6>
                          <ul>
                            {techniques.map((technique) => (
                              <li key={`elaboration-${technique}`}>
                                {technique}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      <div className="m-3 mt-2">
                        <h6>{t("prominent_topics.suggestions")}</h6>
                        {suggestion || impact ? (
                          <ul>
                            <li key={`suggestion-${suggestion}`}>
                              {suggestion}
                            </li>
                            <li key={`impact-${impact}`}>{impact}</li>
                          </ul>
                        ) : (
                          <p className="m-3 mt-2">
                            {t("prominent_topics.no_suggestions")}
                          </p>
                        )}
                      </div>
                    </Accordion.Body>
                  </Accordion.Item>
                )
              )}
            </Accordion>
          ) : (
            <Alert variant="warning">{t("prominent_topics.null")}</Alert>
          )}
        </section>
      ) : null}
    </ReviewToolCard>
  );
};
