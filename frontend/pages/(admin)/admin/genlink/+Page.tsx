import { ClipboardIconButton } from "#components/ClipboardIconButton/ClipboardIconButton";
import { MyProseLinks } from "#components/MyProseLinks/MyProseLinks";
import { Button as TwButton } from "#components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#components/ui/card.tsx";
import { WritingTaskFilter } from "#components/WritingTaskFilter/WritingTaskFilter";
import { WritingTaskInfo } from "#components/WritingTaskInfo/WritingTaskInfo";
import { ReviewTool } from "#lib/ReviewResponse";
import { checkWordCount } from "#lib/ToolSettings";
import {
  type DbWritingTask,
  isEnabled,
  isWritingTask,
  WritingTask,
} from "#lib/WritingTask";
import {
  faBroom,
  faCheckDouble,
  faTrash,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import classNames from "classnames";
import { convertToHtml } from "mammoth/mammoth.browser";
import { Activity, ChangeEvent, FC, useCallback, useState } from "react";
import {
  Button,
  ButtonGroup,
  Form,
  InputGroup,
  ListGroup,
} from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { useData } from "vike-react/useData";
import { usePageContext } from "vike-react/usePageContext";
import { Data } from "./+data";
import {
  onClearSnapshotCache,
  onDeleteSnapshot,
  onInsertSnapshot,
  onInsertWritingTask,
} from "./Page.telefunc";

/** Page for generating links to writing tasks with optional document upload to generate previews. */
export const Page: FC = () => {
  const { t } = useTranslation();
  const { t: tr } = useTranslation("review");
  const { snapshots, tasks } = useData<Data>();
  const [mySnapshots, setMySnapshots] = useState(snapshots);
  const { settings } = usePageContext();

  const [data, setData] = useState<DbWritingTask[]>([]);
  const [selected, setSelected] = useState<DbWritingTask | null>(null);
  const hostname = new URL(import.meta.env.BASE_URL, window.location.href); // base url for link
  const [custom, setCustom] = useState<WritingTask | null>(null); // Uploaded file content.
  const [valid, setValid] = useState(true); // Uploaded file validity.
  const [error, setError] = useState(""); // Error messages for uploaded file.
  const updateSelected = useCallback(
    (selected: DbWritingTask | null) => {
      setSelected(selected);
      if (selected) {
        const tools =
          selected.info.review_tools
            ?.filter(
              ({ tool }) =>
                settings &&
                tool in settings &&
                settings[tool as keyof typeof settings]
            )
            .map(({ tool, enabled }) => (enabled ? tool : null))
            .filter((tool): tool is string => tool !== null) ?? [];
        setEnabledTools(tools);
      } else {
        setEnabledTools([]);
      }
    },
    [settings]
  );
  const onFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) {
      return;
    }
    if (files.length > 1) {
      setValid(false);
      setError(t("select_task.multiple_file_error"));
      return;
    }

    try {
      const content = await files[0].text();
      const json = JSON.parse(content);
      // validation against the WritingTask schema is done in the telefunc onInsertWritingTask function.
      if (!isWritingTask(json)) {
        setValid(false);
        setError(t("select_task.invalid_upload"));
        return;
      }
      const response = await onInsertWritingTask(json);
      if ("error" in response) {
        setValid(false);
        setError(
          `Error inserting writing task: ${JSON.stringify(response.error)}`
        );
        return;
      }
      setValid(true);
      const { id } = response;
      const custom = {
        ...json,
        _id: id,
        info: { ...json.info, id },
        public: false,
      };
      setCustom(custom);
      updateSelected(custom);
    } catch (err) {
      // expecting JSON parser error.
      // TODO provide error message to invalid text.
      setValid(false);
      console.error(err);
      if (err instanceof SyntaxError) {
        setError(t("select_task.malformed_json"));
      } else {
        setError(t("select_task.invalid_upload"));
      }
    }
  };
  const [document, setDocument] = useState<File | null>(null);
  const [documentHtml, setDocumentHtml] = useState<string | null>(null);
  const [validDocument, setValidDocument] = useState(true); // Uploaded file validity.
  const [errorDocument, setErrorDocument] = useState(""); // Error messages for uploaded file.
  const [enabledTools, setEnabledTools] = useState<string[]>([]); // FIXME type this as ReviewTool[]

  const onDocumentChange = async (event: ChangeEvent<HTMLInputElement>) => {
    try {
      const files = event.target.files;
      if (!files || files.length === 0) {
        setValidDocument(true);
        setErrorDocument("");
        setDocument(null);
        return;
      }
      if (files.length > 1) {
        throw new Error(t("select_task.multiple_file_error"));
      }
      const file = files[0];
      if (
        file.type !==
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        throw new Error(t("admin:genlink.document.invalid_file_type"));
      }
      // Test valid format
      const { value, messages } = await convertToHtml(
        { arrayBuffer: await file.arrayBuffer() },
        {
          styleMap: "u => u", // Preserve underline styles (str | str[] | regexp)
        }
      );
      if (Array.isArray(messages) && messages.length) {
        throw new Error(
          t("admin:genlink.document.invalid_file_content", {
            message: messages.map((m) => m.message).join("; "),
          })
        );
      }
      if (!value || value.trim().length === 0) {
        throw new Error(
          t("admin:genlink.document.invalid_file_content", {
            message: t("admin:genlink.document.empty_content"),
          })
        );
      }
      const { valid, wordCount, maxWords } = checkWordCount(value, settings);
      if (!valid) {
        throw new Error(
          t("admin:genlink.document.too_large", {
            wordCount,
            maxWords,
          })
        );
      }

      setErrorDocument("");
      setValidDocument(true);
      setDocumentHtml(value);
      setDocument(file);
    } catch (err) {
      setValidDocument(false);
      setDocument(null);
      console.error(err);
      if (err instanceof Error) {
        setErrorDocument(err.message);
      }
    }
  };

  const reviewTools: ReviewTool[] = [
    "expectations",
    "lines_of_arguments",
    "prominent_topics",
    "logical_flow",
    "paragraph_clarity",
    "professional_tone",
    "sources",
  ];

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="tw:text-lg">
            {t("admin:genlink.title")}
          </CardTitle>
          <CardDescription>{t("admin:genlink.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="tw:flex tw:flex-row tw:grow tw:items-stretch tw:gap-3 tw:w-full tw:max-h-[30rem]">
            <div className="tw:flex tw:flex-col tw:items-stretch tw:gap-3 tw:w-1/2">
              <div className="tw:flex tw:flex-row tw:items-stretch tw:gap-3 tw:grow tw:overflow-hidden">
                <WritingTaskFilter tasks={tasks} update={setData} />
                <ListGroup className="tw:overflow-auto tw:w-full tw:min-h-full">
                  {data
                    .toSorted((a, b) => a.info.name.localeCompare(b.info.name))
                    .map((task) => (
                      <ListGroup.Item
                        key={task.info.id ?? task.info.name}
                        action
                        active={selected === task}
                        onClick={() => updateSelected(task)}
                      >
                        {task.info.name}
                      </ListGroup.Item>
                    ))}
                  {custom && (
                    <ListGroup.Item
                      key={"custom"}
                      action
                      active={selected === custom}
                      onClick={() => updateSelected(custom)}
                    >
                      {custom.info.name}
                    </ListGroup.Item>
                  )}
                  <ListGroup.Item
                    key="null"
                    action
                    variant="warning"
                    active={!selected}
                    onClick={() => updateSelected(null)}
                  >
                    {t("select_task.null")}
                  </ListGroup.Item>
                </ListGroup>
              </div>
              <Form.Group>
                <Form.Label>{t("admin:genlink.json")}</Form.Label>
                <Form.Control
                  type="file"
                  onChange={onFileChange}
                  accept=".json"
                  isInvalid={!valid}
                />
                <Form.Control.Feedback type="invalid">
                  {error}
                </Form.Control.Feedback>
              </Form.Group>
            </div>
            <div className="tw:w-1/2 tw:overflow-auto">
              <MyProseLinks hostname={hostname} selected={selected} />
              <WritingTaskInfo task={selected} />
            </div>
          </div>

          <hr />
          <div>
            <h5>{t("admin:genlink.document.title")}</h5>
            <p>{t("admin:genlink.document.description")}</p>
            <Form
              onSubmit={async (event) => {
                event.preventDefault();
                if (!selected || !document || !documentHtml) {
                  return;
                }
                try {
                  const filename = document.name;

                  const insert = await onInsertSnapshot(
                    selected,
                    documentHtml,
                    filename,
                    enabledTools
                  );
                  if (insert.success && insert.snapshot?.id) {
                    window.open(`/snapshot/${insert.snapshot.id}`, "_blank");
                    setMySnapshots((prev) => [...prev, insert.snapshot]);
                  } else {
                    console.error("Failed to insert snapshot:", insert.error);
                    // TODO: display error to user in UI
                  }
                } catch (error) {
                  console.error("Error inserting snapshot:", error);
                }
              }}
            >
              <input
                type="hidden"
                name="task"
                value={JSON.stringify(selected)}
                className="tw:hidden"
                readOnly={true}
              />
              <Form.Group>
                <Form.Label>{t("admin:genlink.document.upload")}</Form.Label>
                <Form.Control
                  type="file"
                  name="document"
                  onChange={onDocumentChange}
                  accept=".docx"
                  disabled={!selected}
                  isInvalid={!validDocument}
                />
                <Form.Control.Feedback type="invalid">
                  {errorDocument}
                </Form.Control.Feedback>
              </Form.Group>
              <Activity mode={!selected ? "hidden" : "visible"}>
                <Form.Group className="container mt-3">
                  <Form.Label>{t("admin:genlink.document.tools")}</Form.Label>
                  <ButtonGroup
                    aria-label={t("admin:genlink.document.select_label")}
                    className="ms-2"
                  >
                    <Button
                      size="sm"
                      variant="primary"
                      title={t("admin:genlink.document.select_all")}
                      onClick={() => {
                        const allTools = selected?.info.review_tools
                          ?.filter(
                            ({ tool }) =>
                              settings &&
                              tool in settings &&
                              settings[tool as keyof typeof settings]
                          )
                          .filter(({ enabled }) => enabled)
                          .map(({ tool }) => tool) as string[];
                        setEnabledTools(allTools);
                      }}
                    >
                      <FontAwesomeIcon icon={faCheckDouble} />
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      title={t("admin:genlink.document.deselect_all")}
                      onClick={() => {
                        setEnabledTools([]);
                      }}
                    >
                      <FontAwesomeIcon icon={faXmark} />
                    </Button>
                  </ButtonGroup>
                  <div className="row">
                    {selected?.info.review_tools
                      ?.filter(
                        ({ tool }) =>
                          settings &&
                          tool in settings &&
                          settings[tool as keyof typeof settings]
                      )
                      .map(({ tool, enabled }) => (
                        <div
                          className="col-lg-2 col-md-4 col-sm-6 form-check"
                          key={tool}
                        >
                          <label
                            className={classNames(
                              "form-check-label",
                              enabled ? "" : "text-secondary"
                            )}
                            aria-disabled={
                              !selected || !isEnabled(selected, tool)
                            }
                          >
                            <input
                              type="checkbox"
                              className="form-check-input"
                              disabled={!selected || !isEnabled(selected, tool)}
                              name={`tool_config[]`}
                              value={tool}
                              checked={enabledTools.includes(tool)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setEnabledTools((prev) => [...prev, tool]);
                                } else {
                                  setEnabledTools((prev) =>
                                    prev.filter((t) => t !== tool)
                                  );
                                }
                              }}
                            />
                            {tr(`review:${tool}.title`)}
                          </label>
                        </div>
                      ))}
                  </div>
                </Form.Group>
              </Activity>
              <Button
                type="submit"
                disabled={!selected || !document || !enabledTools.length}
              >
                {t("admin:genlink.submit")}
              </Button>
            </Form>
          </div>
        </CardContent>
      </Card>
      {mySnapshots.length > 0 && (
        <Card className="tw:my-1">
          <CardHeader>
            <CardTitle className="tw:text-lg">
              {t("admin:genlink.existing_snapshots")}
            </CardTitle>
            <CardDescription>
              {t("admin:genlink.existing_snapshots_description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="tw:text-base">
            <ul>
              {mySnapshots.map(({ id, task, filename, timestamp }) => (
                <li key={`${id}`}>
                  <a href={`/snapshot/${id}`} target="_blank">
                    {task.info.name}: {filename} (
                    {new Date(timestamp).toLocaleString()})
                  </a>
                  <div className="tw:flex-row tw:gap-1 tw:items-center tw:inline-flex">
                    <ClipboardIconButton
                      onClick={() =>
                        navigator.clipboard.writeText(
                          new URL(`/snapshot/${id}`, hostname).toString()
                        )
                      }
                    />
                    <Form
                      onSubmit={async (event) => {
                        event.preventDefault();
                        const data = new FormData(event.currentTarget);
                        const id = data.get("id") as string;
                        const tool = data.get("tool") as ReviewTool | "*";

                        const response = await onClearSnapshotCache(id, tool);
                        if (!response.success) {
                          console.error(response.message);
                        }
                      }}
                    >
                      <input type="hidden" name="id" value={id} />
                      <InputGroup>
                        <Form.Select
                          aria-label={t("admin:genlink.select_tool")}
                          name="tool"
                          size="sm"
                        >
                          <option value="*">All</option>
                          {reviewTools.map((tool) => (
                            <option key={tool} value={tool}>
                              {tr(`review:${tool}.title`)}
                            </option>
                          ))}
                        </Form.Select>
                        <Button
                          variant="icon"
                          className="text-danger bg-light"
                          type="submit"
                          title={t("admin:genlink.refresh_snapshot")}
                        >
                          <FontAwesomeIcon icon={faBroom} />
                        </Button>
                      </InputGroup>
                    </Form>
                    <TwButton
                      variant="destructive"
                      onClick={() => {
                        onDeleteSnapshot(id).then(({ success, value }) => {
                          if (!success) {
                            console.error("Failed to delete snapshot:", value);
                          } else {
                            setMySnapshots((prev) =>
                              prev.filter((s) => s.id !== id)
                            );
                            // Optionally, add logic to remove the deleted snapshot from the UI
                          }
                        });
                      }}
                      title={t("admin:genlink.delete_snapshot")}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </TwButton>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </>
  );
};
