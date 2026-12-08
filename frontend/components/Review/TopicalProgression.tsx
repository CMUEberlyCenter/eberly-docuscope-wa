/**
  Here is a brief summary of what the icons mean.

      Disc — At least one sentence in the paragraph includes the word (topic) on the left side of the main verb of the sentence.
      Hollow circle — All of the instances of the word (topic) in the paragraph are on the right side of the sentences.
      Dot on the shoulder — If the word (topic) appears in the first sentence of the paragraph a small dot is added to the icon. The dot can bee added to (1) or (2) above.

  So, there are 4 possible icons.

  When topic clusters (groups of words/topics) are used, (1) and (2) above can be show at a much smaller size. These small icons are used if a topic does not satisfy the requirement for Global Topic.

  The following is a brief definition of global and local topics.

  A topic is a global topic if:

      it appears in 2 or more paragraphs, AND
      it appears at least once on the left side of the main verb in a sentence, AND
      it is also a Local Topic.

  A topic is a local topic in a given paragraph if:

      it appears in 2 or more sentences within the paragraph, AND
      it appears at least once on the left side of the main verb in a sentence within the paragraph.

 */
import { useFileText } from "#components/FileUpload/FileTextContext.tsx";
import classNames from "classnames";
import DT from "datatables.net-dt";
import "datatables.net-fixedcolumns-dt";
import DataTable from "datatables.net-react";
import {
    type FC,
    type HTMLProps,
    useEffect,
    useRef,
    useState
} from "react";
import {
    Button,
    Col,
    Container,
    type ContainerProps,
    Row,
} from "react-bootstrap";
import { Translation, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";
import { useOnTopicData } from "../ReviewContext/OnTopicDataContext";
import { ReviewToolCard } from "../ReviewContext/ReviewContext";
import "./TopicalProgression.scss";

// eslint-disable-next-line @eslint-react/rules-of-hooks -- DataTables library registration.
DataTable.use(DT);

/**
 * Remove paragraph-highlight, sentence-highlight, and word-highlight css classes.
 * This should use dispatch to set the context instead of direct DOM manipulation but
 * this uses onTopic's data attributes.
 */
function clearAllHighlights() {
  // Select all paragraphs
  document
    .querySelectorAll(".user-text .paragraph.paragraph-highlight")
    .forEach((para) => para.classList.remove("paragraph-highlight"));

  // Select all sentences
  document
    .querySelectorAll(".user-text .sentence.sentence-highlight")
    .forEach((sentence) => sentence.classList.remove("sentence-highlight"));

  // Select all topics
  document
    .querySelectorAll(".user-text .word.word-highlight")
    .forEach((word) => word.classList.remove("word-highlight"));
}

type IndicatorIconProps = {
  unit: {
    is_left: boolean;
    is_topic_sent: boolean;
  } | null;
};

/** Component for rendering the appropriate icon. */
const IndicatorIcon: FC<IndicatorIconProps> = ({
  unit,
}: IndicatorIconProps) => {
  if (unit === null) return undefined;
  if (unit.is_left) {
    return unit.is_topic_sent ? (
      <DotSolidCircle />
    ) : (
      <SolidCircle style={{ marginLeft: "0.3rem" }} />
    );
  }
  return unit.is_topic_sent ? (
    <DotOutlineCircle />
  ) : (
    <OutlineCircle style={{ marginLeft: "0.3rem" }} />
  );
};

/** Solid circle icon component. */
const SolidCircle: FC<HTMLProps<HTMLSpanElement>> = ({
  style,
  className,
  ...props
}) => (
  <Translation ns={"review"}>
    {(t) => (
      <i
        {...props}
        className={classNames(
          "fa-solid fa-circle text-organization",
          className
        )}
        style={{ ...style, fontSize: "1rem" }}
        title={t("organization.legend.before_verb")}
        aria-description={t("organization.legend.solid_circle")}
      ></i>
    )}
  </Translation>
);

/** Solid cirle with annotation dot icon component. */
const DotSolidCircle: FC<HTMLProps<HTMLSpanElement>> = ({
  className,
  ...props
}) => (
  <Translation ns={"review"}>
    {(t) => (
      <span
        {...props}
        className={classNames("text-nowrap text-organization", className)}
        title={t("organization.legend.before_topic")}
        aria-description={t("organization.legend.dot_solid_circle")}
      >
        <i
          className="fa-solid fa-circle"
          style={{ fontSize: "0.3rem", transform: "translateY(-0.75rem)" }}
        ></i>
        <i className="fa-solid fa-circle" style={{ fontSize: "1rem" }}></i>
      </span>
    )}
  </Translation>
);

/** Circle outline icon component. */
const OutlineCircle: FC<HTMLProps<HTMLSpanElement>> = ({
  style,
  className,
  ...props
}) => (
  <Translation ns={"review"}>
    {(t) => (
      <i
        {...props}
        className={classNames(
          "fa-regular fa-circle text-organization",
          className
        )}
        style={{ ...style, fontSize: "1rem" }}
        title={t("organization.legend.after_verb")}
        aria-description={t("organization.legend.empty_circle")}
      ></i>
    )}
  </Translation>
);

/** Circle outline with annotation dot icon component. */
const DotOutlineCircle: FC<HTMLProps<HTMLSpanElement>> = ({
  className,
  ...props
}) => (
  <Translation ns={"review"}>
    {(t) => (
      <span
        {...props}
        className={classNames("text-nowrap text-organization", className)}
        title={t("organization.legend.after_topic")}
        aria-description={t("organization.legend.dot_outline_circle")}
      >
        <i
          className="fa-solid fa-circle"
          style={{ fontSize: "0.3rem", transform: "translateY(-0.75rem)" }}
        ></i>
        <i className="fa-regular fa-circle" style={{ fontSize: "1rem" }}></i>
      </span>
    )}
  </Translation>
);

/** Legend for data representation for these tools. */
const Legend: FC<ContainerProps> = (props) => (
  <Translation ns={"review"}>
    {(t) => (
      <Container {...props}>
        <Row xs={"auto"} md={"auto"} lg={2}>
          <Col>
            <SolidCircle /> {t("organization.legend.before_verb")}
          </Col>
          <Col>
            <DotSolidCircle /> <DotOutlineCircle />{" "}
            {t("organization.legend.topic")}
          </Col>
          <Col>
            <OutlineCircle /> {t("organization.legend.after_verb")}
          </Col>
          <Col>
            <span
              className="fake-btn border rounded border-primary text-center text-primary"
              title={t("organization.legend.boxed_number")}
            >
              1
            </span>{" "}
            {t("organization.legend.location")}
          </Col>
        </Row>
      </Container>
    )}
  </Translation>
);

type Topic = string[];
type SelectedRowCol = {
  paragraph?: number;
  topic?: Topic;
  sentence?: number;
} | null;

/** Organization review tool component. */
export const TopicalProgression: FC<HTMLProps<HTMLDivElement>> = (props) => {
  const { review, pending, mutation } = useOnTopicData();
  const {
    urlParsed: { searchOriginal },
  } = usePageContext();
  const searchParams = searchOriginal || "";
  const { mutate } = mutation ?? {};
  const [document] = useFileText();
  const { t } = useTranslation("review");
  const showToggle = false;
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const paragraphRange =
    review && "response" in review
      ? [...Array(review.response.coherence?.num_paras ?? 0).keys()]
      : [];
  const [selected, setSelected] = useState<SelectedRowCol>(null);

  // This was the start of an attempt at dynamically importing DataTable to avoid ssr issues.
  //   const [DataTable, setDataTable] = useState<DataTableComponent | null>(null);
  // useEffect(() => {
  //   /** Initialize DataTable dynamically in case of ssr. */
  //   const initDT = async () => {
  //     const { default: dt_react } = await import("datatables.net-react");
  //     const { default: style } = await import("datatables.net-dt");
  //     await import("datatables.net-fixedcolumns-dt");
  //     dt_react.use(style);
  //     setDataTable(() => dt_react);
  //   };
  //   initDT();
  // }, []);

  const onSelectTopic = (topic: Topic) => {
    setSelected((current) => ({
      ...current,
      topic: topic === current?.topic ? undefined : topic,
    }));
  };
  const onSelectParagraph = (paragraph: number) => {
    setSelected((current) => ({
      ...current,
      paragraph: current?.paragraph === paragraph ? undefined : paragraph,
    }));
  };
  const onSelectCell = (topic: Topic, paragraph: number) => {
    setSelected((current) =>
      current?.paragraph === paragraph && current?.topic === topic
        ? null
        : { paragraph, topic }
    );
  };
  useEffect(() => {
    const container = tableContainerRef.current;
    if (!container) return;

    // DataTables may clone the header; cloned controls aren't wired to React.
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>(
        "[data-paragraph-index]"
      );
      if (!button || !container.contains(button)) return;
      const paragraph = Number(button.dataset.paragraphIndex);
      if (Number.isInteger(paragraph)) onSelectParagraph(paragraph);
    };
    container.addEventListener("click", handleClick);
    return () => container.removeEventListener("click", handleClick);
  }, []);
  useEffect(() => {
    tableContainerRef.current
      ?.querySelectorAll<HTMLButtonElement>("[data-paragraph-index]")
      .forEach((button) => {
        const active =
          Number(button.dataset.paragraphIndex) === selected?.paragraph;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
  }, [selected?.paragraph]);

  useEffect(() => {
    clearAllHighlights();
    selected?.topic?.forEach((topic) =>
      window.document
        .querySelectorAll(`.user-text .word[data-topic="${topic}"]`)
        .forEach((ele) => ele.classList.add("word-highlight"))
    );
    if (typeof selected?.paragraph === "number") {
      const ele = window.document.querySelector(
        `.user-text .paragraph[data-ds-paragraph="${selected.paragraph + 1}"]`
      );
      ele?.scrollIntoView({ behavior: "smooth", block: "center" });
      ele?.classList.add("paragraph-highlight");
    }
  }, [selected]);
  useEffect(() => {
    if (document) {
      mutate?.({ document });
    } else {
      navigate(`..${searchParams}`);
    }
  }, [mutate, document, searchParams]);
  return (
    <ReviewToolCard
      title={t("organization.title")}
      instructionsKey={"term_matrix"}
      errorMessage={t("organization.error")}
      review={review}
      isPending={pending}
      className="organization"
      {...props}
    >
      <Legend />
      <div ref={tableContainerRef} className="mt-1 tw:w-full tw:grow">
        {review && "response" in review && paragraphRange.length > 0 ? (
          <DataTable
            className="tw:nowrap tw:w-full tw:text-left"
            options={{
              paging: false,
              order: [],
              scrollCollapse: true,
              scrollX: true,
              scrollY: "50vh",
              columnDefs: [
                { targets: "no-sort", orderable: false },
                { target: 0 },
              ],
              fixedColumns: { start: 1 },
              caption: t("organization.coherence.title"),
              searching: false,
            }}
          >
            {/* <caption>{t("organization.coherence.title")}</caption> */}
            <thead>
              <tr>
                <th>{t("organization.coherence.paragraphs")}</th>
                {paragraphRange.map((i) => (
                  <th
                    key={`key-paragraph-${i}`}
                    data-dt-order={false}
                    className="no-sort p-0 text-center"
                  >
                    <Button
                      key={`btn-paragraph-${i}`}
                      data-paragraph-index={i}
                      size="sm"
                      variant="outline-primary"
                      active={i === selected?.paragraph}
                    >
                      {`${i + 1}`}
                    </Button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Visualization Topics */}
              {review?.response.coherence?.error
                ? null
                : review?.response.coherence?.data
                  .filter(
                    ({ is_topic_cluster }) => is_topic_cluster || !showToggle
                  )
                  .map(({ topic, is_non_local, paragraphs, sent_count }) => {
                    const isSelectedTopic = topic === selected?.topic;
                    const topi = topic.at(2)?.replaceAll("_", " ") ?? "";
                    const [left, right] = ["l", "r"].map((lr) =>
                      is_non_local ? lr : lr.toUpperCase()
                    );
                    const paraIconClass = is_non_local
                      ? "topic-icon-small"
                      : "topic-icon-large";
                    return (
                      <tr
                        key={`topic-paragraph-key-${JSON.stringify({ topic, is_non_local, paragraphs, sent_count })}`}
                        className={isSelectedTopic ? "bg-highlight" : ""}
                      >
                        <td
                          data-search={topi}
                          data-order={sent_count}
                          className="p-0"
                        >
                          <Button
                            className="tw:w-full tw:text-primary text-start"
                            variant="none"
                            active={topic === selected?.topic}
                            onClick={() => onSelectTopic(topic)}
                          >
                            {topi}
                          </Button>
                        </td>
                        {paragraphs.map((paraType, j) => {
                          const paraContent = `${paraType?.is_left ? left : right
                            }${paraType?.is_topic_sent ? "" : "*"}`;
                          return (
                            <td
                              // need to use index as the source array is positional and has null values
                              key={`topic-key-${j}`} // eslint-disable-line @eslint-react/no-array-index-key
                              className={classNames(
                                "p-0 text-center",
                                selected?.paragraph === j
                                  ? "bg-highlight"
                                  : ""
                              )}
                            >
                              {paraType ? (
                                <Button
                                  variant="icon"
                                  title={paraContent}
                                  className={paraIconClass}
                                  onClick={() => onSelectCell(topic, j)}
                                >
                                  <IndicatorIcon unit={paraType} />
                                </Button>
                              ) : null}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
            </tbody>
          </DataTable>
        ) : (
          <div className="alert alert-info">
            {t("organization.coherence.null")}
          </div>
        )}
      </div>
    </ReviewToolCard>
  );
};
