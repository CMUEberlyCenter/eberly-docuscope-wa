/* @overview: This is the configuration page for LTI deeplinking. The user selects a writing task and a tool. */
import { WritingTaskFilter } from "#components/WritingTaskFilter/WritingTaskFilter";
import { WritingTaskInfo } from "#components/WritingTaskInfo/WritingTaskInfo";
import { WritingTaskRulesTree } from "#components/WritingTaskRulesTree/WritingTaskRulesTree";
import { type WritingTask } from "#lib/WritingTask";
import { type FC, useId, useRef, useState } from "react";
import {
  Button,
  Form,
  ListGroup,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { useData } from "vike-react/useData";
import type { Data } from "./+data";
import "./style.scss";

export const Page: FC = () => {
  const { t } = useTranslation();
  const { tasks, ltik } = useData<Data>();
  const [selected, setSelected] = useState<WritingTask | null>(null);
  const [data, setData] = useState<WritingTask[]>([]);

  const selectId = useId();
  const [tool, setTool] = useState<string>("");
  const targetRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);

  return (
    <main className="tw:h-full tw:flex tw:flex-col tw:overflow-hidden gap-1 p-1 small">
      <div className="tw:grow tw:min-h-0 tw:h-full tw:overflow-hidden position-relative">
        {/* <Activity mode={index === 0 ? "visible" : "hidden"}> */}
        {/* <ViewTransition enter="auto" exit="auto"> available in canary https://react.dev/reference/react/ViewTransition */}
        <div
          className={`tw:min-h-0 tw:h-full tw:overflow-hidden position-absolute top-0 start-0 d-flex flex-row gap-3 align-items-stretch slide-container start ${index === 0 ? "active" : ""}`}
        >
          <div className="w-100">
            <h5 className="fw-bold">{t("select_task.title")}</h5>
            <WritingTaskFilter tasks={tasks} update={setData} />
          </div>
          <ListGroup className="w-100 overflow-auto minh-0 h-100">
            {data
              .toSorted((a, b) => a.info.name.localeCompare(b.info.name))
              .map((task) => (
                <ListGroup.Item
                  key={task.info.name}
                  action
                  active={selected === task}
                  onClick={() => setSelected(task)}
                >
                  {task.info.name}
                </ListGroup.Item>
              ))}
            <ListGroup.Item
              key="null"
              action
              variant="warning"
              active={!selected}
              onClick={() => setSelected(null)}
            >
              {t("select_task.null")}
            </ListGroup.Item>
          </ListGroup>
          <div className="w-100 h-100 minh-0 d-flex flex-column gap-2 align-items-stretch">
            <div className="flex-grow-1 minh-0 overflow-hidden">
              <WritingTaskInfo task={selected} />
            </div>
            <div className="d-flex justify-content-end">
              <Button
                variant="secondary"
                disabled={!selected}
                onClick={() => setIndex(1)}
              >
                {t("deeplinking.next")}
              </Button>
            </div>
          </div>
        </div>
        {/* </Activity> */}
        {/* <Activity mode={index === 1 ? "visible" : "hidden"}> */}
        <div
          className={`tw:min-h-0 tw:h-full tw:w-full tw:overflow-hidden position-absolute top-0 start-0 tw:flex tw:flex-col gap-3 align-items-stretch slide-container end ${index === 1 ? "active" : ""}`}
        >
          <WritingTaskRulesTree
            detailsClassName="border border-2 rounded"
            task={selected}
            includeTitle
            className="tw:grow tw:min-h-0"
          />
          <div>
            <Button
              variant="secondary"
              className=""
              onClick={() => setIndex(0)}
            >
              {t("deeplinking.previous")}
            </Button>
          </div>
        </div>
        {/* </Activity> */}
      </div>
      <hr />
      <div>
        <Form
          noValidate
          method="post"
          className="tw:flex gap-2 justify-content-between align-items-center"
          onSubmit={(event) => {
            if (!selected) {
              const confirmation = window.confirm(t("deeplinking.confirm"));
              if (!confirmation) {
                event.preventDefault();
              }
            }
          }}
        >
          <input
            type="hidden"
            name="ltik"
            value={ltik}
            readOnly={true}
            className="tw:hidden"
          />
          {/* <input
            type="hidden"
            name="file"
            value={JSON.stringify(selected ?? null)}
            className="tw:hidden"
            readOnly={true}
          /> */}
          <input
            type="hidden"
            name="taskid"
            value={selected?.info.id ?? ""}
            className="tw:hidden"
            readOnly={true}
          />
          <label htmlFor={selectId} className="h5 fw-bold w-100">
            {t("deeplinking.select_tool")}
          </label>
          <div className="tw:w-full">
            <select
              id={selectId}
              className="form-select"
              name="tool"
              required
              onChange={(e) => setTool(e.target.value)}
              value={tool}
            >
              <option value="">---</option>
              <option value="draft">{t("deeplinking.option.draft")}</option>
              <option value="review">{t("deeplinking.option.review")}</option>
            </select>
          </div>
          <div className="tw:w-full tw:flex justify-content-end">
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip>
                  {t(!tool ? "deeplinking.disabled" : t("deeplinking.enabled"))}
                </Tooltip>
              }
            >
              <div>
                <button
                  ref={targetRef}
                  type="submit"
                  className="btn btn-primary"
                  disabled={!tool}
                  title={!tool ? t("deeplinking.disabled") : undefined}
                >
                  {t("select")}
                </button>
              </div>
            </OverlayTrigger>
          </div>
        </Form>
      </div>
    </main>
  );
};
