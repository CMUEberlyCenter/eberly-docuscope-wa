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
import type { OnTopicData } from "#lib/OnTopicData";
import {
  type ColumnDef,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import classNames from "classnames";
import { type FC, type HTMLProps, useEffect, useMemo, useState } from "react";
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
        className={classNames("tw:text-nowrap text-organization", className)}
        title={t("organization.legend.before_topic")}
        aria-description={t("organization.legend.dot_solid_circle")}
      >
        <i
          className="fa-solid fa-circle tw:text-[0.3rem]"
          style={{ transform: "translateY(-0.75rem)" }}
        ></i>
        <i className="fa-solid fa-circle tw:text-[1rem]"></i>
      </span>
    )}
  </Translation>
);

/** Circle outline icon component. */
const OutlineCircle: FC<HTMLProps<HTMLSpanElement>> = ({
  className,
  ...props
}) => (
  <Translation ns={"review"}>
    {(t) => (
      <i
        {...props}
        className={classNames(
          "fa-regular fa-circle text-organization tw:text-[1rem]",
          className
        )}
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
        className={classNames("tw:text-nowrap text-organization", className)}
        title={t("organization.legend.after_topic")}
        aria-description={t("organization.legend.dot_outline_circle")}
      >
        <i
          className="fa-solid fa-circle tw:text-[0.3rem]"
          style={{ transform: "translateY(-0.75rem)" }}
        ></i>
        <i className="fa-regular fa-circle tw:text-[1rem]"></i>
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
              className="fake-btn tw:border tw:rounded tw:border-primary tw:text-center tw:text-primary"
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

type TopicRow = NonNullable<OnTopicData["coherence"]>["data"][number];
const emptyTopics: TopicRow[] = [];
const topicTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
});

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
  const coherence =
    review && "response" in review ? review.response.coherence : undefined;
  const paragraphCount = coherence?.num_paras ?? 0;
  const [selected, setSelected] = useState<SelectedRowCol>(null);
  const columns = useMemo<ColumnDef<typeof topicTableFeatures, TopicRow>[]>(
    () => [
      {
        id: "topic",
        accessorFn: ({ topic }) => topic.at(2)?.replaceAll("_", " ") ?? "",
        sortFn: sortFn_text,
        sortDescFirst: false,
      },
      ...Array.from({ length: paragraphCount }, (_, index) => ({
        id: `paragraph-${index}`,
        enableSorting: false,
      })),
    ],
    [paragraphCount]
  );
  const table = useTable({
    features: topicTableFeatures,
    columns,
    data: coherence?.error ? emptyTopics : (coherence?.data ?? emptyTopics),
  });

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
      <Legend className="tw:mb-1" />
      <div className="tw:w-full tw:grow">
        {paragraphCount > 0 ? (
          <div className="topic-table-scroll tw:overflow-auto">
            <table className="topic-table tw:w-full tw:whitespace-nowrap tw:text-left">
              <caption>{t("organization.coherence.title")}</caption>
              <thead>
                {table.getHeaderGroups().map((group) => (
                  <tr key={group.id}>
                    {group.headers.map(({ id, column }, index) => {
                      if (column.id === "topic") {
                        const direction = column.getIsSorted();
                        return (
                          <th
                            key={id}
                            scope="col"
                            aria-sort={
                              direction === "asc"
                                ? "ascending"
                                : direction === "desc"
                                  ? "descending"
                                  : "none"
                            }
                          >
                            <Button
                              type="button"
                              variant="none"
                              className="tw:w-full tw:text-start tw:font-bold"
                              onClick={column.getToggleSortingHandler()}
                            >
                              {t("organization.coherence.paragraphs")}{" "}
                              <span aria-hidden="true">
                                {direction === "asc"
                                  ? "↑"
                                  : direction === "desc"
                                    ? "↓"
                                    : "↕"}
                              </span>
                            </Button>
                          </th>
                        );
                      }

                      const paragraph = index - 1;
                      const active = paragraph === selected?.paragraph;
                      return (
                        <th
                          key={id}
                          scope="col"
                          className="tw:p-0 tw:text-center"
                        >
                          <Button
                            type="button"
                            size="sm"
                            variant="outline-primary"
                            active={active}
                            aria-pressed={active}
                            onClick={() => onSelectParagraph(paragraph)}
                          >
                            {paragraph + 1}
                          </Button>
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => {
                  const { topic, is_non_local, paragraphs } = row.original;
                  const isSelectedTopic = topic === selected?.topic;
                  const paraIconClass = is_non_local
                    ? "topic-icon-small"
                    : "topic-icon-large";
                  return (
                    <tr
                      key={row.id}
                      className={isSelectedTopic ? "bg-highlight" : ""}
                    >
                      {row.getAllCells().map((cell, index) => {
                        if (cell.column.id === "topic") {
                          return (
                            <th key={cell.id} scope="row" className="p-0">
                              <Button
                                type="button"
                                className="tw:w-full tw:text-primary tw:text-start"
                                variant="none"
                                active={isSelectedTopic}
                                aria-pressed={isSelectedTopic}
                                onClick={() => onSelectTopic(topic)}
                              >
                                {cell.getValue<string>()}
                              </Button>
                            </th>
                          );
                        }

                        const paragraph = index - 1;
                        const unit = paragraphs[paragraph];
                        const side = unit?.is_left ? "l" : "r";
                        const paraContent = `${is_non_local ? side : side.toUpperCase()}${unit?.is_topic_sent ? "" : "*"}`;
                        return (
                          <td
                            key={cell.id}
                            className={classNames("tw:p-0 tw:text-center", {
                              "bg-highlight": selected?.paragraph === paragraph,
                            })}
                          >
                            {unit && (
                              <Button
                                type="button"
                                variant="icon"
                                title={paraContent}
                                className={paraIconClass}
                                onClick={() => onSelectCell(topic, paragraph)}
                              >
                                <IndicatorIcon unit={unit} />
                              </Button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="alert alert-info">
            {t("organization.coherence.null")}
          </div>
        )}
      </div>
    </ReviewToolCard>
  );
};
