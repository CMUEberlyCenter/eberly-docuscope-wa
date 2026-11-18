import {
  type Claim as ClaimProps,
  LinesOfArgumentsData,
} from "#/lib/ReviewResponse";
import Icon from "#assets/icons/list_arguments_icon.svg?react";
import { useFileText } from "#components/FileUpload/FileTextContext.tsx";
import { useWritingTask } from "#components/WritingTaskContext/WritingTaskContext.tsx";
import classNames from "classnames";
import {
  createContext,
  type FC,
  type HTMLProps,
  use,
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
import type {
  AccordionEventKey,
  AccordionSelectCallback,
} from "react-bootstrap/AccordionContext";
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

export const LinesOfArgumentsContext = createContext<
  ReviewDataContext<LinesOfArgumentsData>
>({ review: null, pending: true });
export const LinesOfArgumentsReviewProvider: FC<{
  children: React.ReactNode;
  fetchFunction: ReviewFetch<LinesOfArgumentsData>;
}> = ({ children, fetchFunction }) => {
  const { review, pending, taggedDocument, mutation } =
    useReview<LinesOfArgumentsData>("lines_of_arguments", fetchFunction);
  return (
    <LinesOfArgumentsContext
      value={{ review, pending, taggedDocument, mutation }}
    >
      {children}
    </LinesOfArgumentsContext>
  );
};

/** Button component for selecting the Lines Of Arguments tool. */
export const LinesOfArgumentsButton: FC<ButtonProps> = (props) => {
  return (
    <Translation ns={["review", "instructions"]}>
      {(t) => (
        <ToolButton
          {...props}
          title={t("review:lines_of_arguments.title")}
          tooltip={t("instructions:lines_of_arguments_scope_note")}
          icon={<Icon />}
        />
      )}
    </Translation>
  );
};

type ClaimsProps = AccordionProps & {
  claims?: ClaimProps[] | null;
};

/** Component for displaying a list of Claims. */
const Claims: FC<ClaimsProps> = ({ claims, ...props }) => {
  const dispatch = useReviewDispatch();
  const prefixId = useId();

  return (
    <Translation ns={"review"}>
      {(t) =>
        claims?.length ? (
          <Accordion {...props}>
            {claims.map(
              (
                {
                  claim,
                  support,
                  claim_sent_ids,
                  support_sent_ids,
                  suggestion,
                  impact,
                },
                i
              ) => (
                <Accordion.Item
                  key={JSON.stringify({
                    claim,
                    support,
                    claim_sent_ids,
                    support_sent_ids,
                    suggestion,
                    impact,
                  })}
                  eventKey={`${prefixId}-${i}`}
                >
                  <Accordion.Header className="accordion-header-highlight">
                    <div className="flex-grow-1">
                      <h6 className="d-inline">
                        {t("lines_of_arguments.claim")}
                      </h6>{" "}
                      <span>{claim}</span>
                    </div>
                    <AlertIcon
                      message={t("lines_of_arguments.no_sentences")}
                      show={
                        (claim_sent_ids ?? []).length +
                          (support_sent_ids ?? []).length ===
                        0
                      }
                    />
                  </Accordion.Header>
                  <Accordion.Body
                    className="p-0 pb-3"
                    onEntered={() =>
                      dispatch({
                        type: "set",
                        sentences: [
                          claim_sent_ids ?? [],
                          support_sent_ids ?? [],
                        ],
                      })
                    }
                    onExit={() => dispatch({ type: "unset" })}
                  >
                    {support && Array.isArray(support) ? (
                      <div
                        className={classNames(
                          "p-3 pb-2",
                          (support_sent_ids ?? []).length &&
                            "highlight highlight-1"
                        )}
                      >
                        <h6>{t("lines_of_arguments.support")}</h6>
                        <ul>
                          {support.map((s) => (
                            <li key={`support-${s}`}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <div className="m-3 mt-2">
                      <h6>{t("lines_of_arguments.suggestions")}</h6>
                      {suggestion || impact ? (
                        <ul>
                          {suggestion ? (
                            <li key={`suggestion-${suggestion}`}>
                              {suggestion}
                            </li>
                          ) : null}
                          {impact ? (
                            <li key={`impact-${impact}`}>{impact}</li>
                          ) : null}
                        </ul>
                      ) : (
                        <p>{t("lines_of_arguments.no_suggestions")}</p>
                      )}
                    </div>
                  </Accordion.Body>
                </Accordion.Item>
              )
            )}
          </Accordion>
        ) : (
          <Alert variant="warning">{t("lines_of_arguments.null")}</Alert>
        )
      }
    </Translation>
  );
};

/**
 * Component for displaying the results of Lines of Arguments review.
 */
export const LinesOfArguments: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const { t } = useTranslation("review");
  const [document] = useFileText();
  const [{ task: writing_task }] = useWritingTask();
  const {
    urlParsed: { searchOriginal },
  } = usePageContext();
  const searchParams = searchOriginal || "";
  const { review, pending, taggedDocument, mutation } = use(
    LinesOfArgumentsContext
  );
  const mutate = mutation?.mutate;
  const [current, setCurrent] = useState<AccordionEventKey>(null);
  const onSelect: AccordionSelectCallback = (eventKey, _event) =>
    setCurrent(eventKey);
  const dispatch = useReviewDispatch();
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
    return () => {
      dispatch({ type: "unset" });
    };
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
      title={t("lines_of_arguments.title")}
      instructionsKey={"lines_of_arguments"}
      errorMessage={t("lines_of_arguments.error")}
      review={review}
      isPending={pending}
      {...props}
    >
      {review && "response" in review ? (
        <section>
          <header>
            <h5 className="text-primary">{t("insights")}</h5>
            <Translation ns="instructions">
              {(t) => <p>{t("lines_of_arguments_insights")}</p>}
            </Translation>
          </header>
          <section className="mt-3">
            {review.response.thesis ? (
              <div>
                <h6 className="d-inline">{t("lines_of_arguments.main")}</h6>{" "}
                <p
                  className={classNames(
                    "d-inline",
                    !current ? "highlight highlight-0" : ""
                  )}
                >
                  {review.response.thesis}
                </p>
              </div>
            ) : null}
            {"strategies" in review.response &&
            Array.isArray(review.response.strategies) ? (
              <section className="mt-3">
                <h6>{t("lines_of_arguments.strategies")}</h6>
                <ul>
                  {[...new Set(review.response.strategies)].map((strat) => (
                    <li key={`loa-strat-${strat}`}>{strat}</li>
                  ))}
                </ul>
              </section>
            ) : null}
            <Claims
              onSelect={onSelect}
              activeKey={current}
              claims={review.response.claims}
            />
            {!review.response.thesis &&
            !review.response.strategies?.length &&
            !review.response.claims?.length ? (
              <Alert variant="warning">{t("lines_of_arguments.null")}</Alert>
            ) : null}
          </section>
        </section>
      ) : null}
    </ReviewToolCard>
  );
};
