import {
  extractKeywords,
  groupByCategory,
  hasKeywords,
  type WritingTask,
} from "#/lib/WritingTask";
import FilterIcon from "#assets/icons/filter_icon.svg?react";
import { faX } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  type Dispatch,
  type FC,
  type HTMLProps,
  type SetStateAction,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button, FloatingLabel, Form, InputGroup } from "react-bootstrap";
import { useTranslation } from "react-i18next";

const sep = ":";
const EMPTY_TASKS: WritingTask[] = [];
const hasPrefix = (prefix: string, key: string) =>
  key.startsWith(`${prefix}${sep}`) &&
  key.substring(prefix.length + sep.length).length > 0;

const getKeyword = (prefix: string, key: string) =>
  key.substring(`${prefix}${sep}`.length);

type CategoryKeywordsProps = {
  prefix: string;
  title: string;
  keywords: string[];
  activeKeywords: string[];
  toggle: (key: string) => void;
  selectNone: () => void;
  selectAll: () => void;
};

const CategoryKeywords: FC<CategoryKeywordsProps> = ({
  prefix,
  title,
  keywords,
  activeKeywords,
  toggle,
  selectAll,
  selectNone,
}) => {
  const { categoryKeywords, keys } = useMemo(() => {
    const categoryKeywords = keywords.filter((key) => hasPrefix(prefix, key));
    return { categoryKeywords, keys: new Set(categoryKeywords) };
  }, [keywords, prefix]);
  const active = useMemo(
    () => new Set(activeKeywords.filter((key) => hasPrefix(prefix, key))),
    [activeKeywords, prefix]
  );
  const allSelected = keys.symmetricDifference(active).size === 0;
  const ref = useRef<HTMLInputElement>(null);
  if (ref.current) {
    ref.current.indeterminate = active.size > 0 && !allSelected;
  }
  const id = useId();

  return (
    <section className="tw:my-3 tw:ms-1">
      <header>
        <Form.Check
          id={`${id}-${prefix}-checkbox-all`}
          type="checkbox"
          label={title}
          className="fs-6 fw-semibold"
          key={`${id}-checkbox-all`}
          checked={allSelected}
          ref={ref}
          onChange={() => (allSelected ? selectNone() : selectAll())}
        />
      </header>
      <Form>
        {categoryKeywords.map((key, i) => (
          <Form.Check
            id={`${id}-${prefix}-checkbox-${i}`}
            type="checkbox"
            label={getKeyword(prefix, key)}
            className="tw:ms-5"
            data-keyword={key}
            key={`${id}-${key}`}
            checked={active.has(key)}
            onChange={() => toggle(key)}
          />
        ))}
      </Form>
    </section>
  );
};

type WritingTaskFilterProps = {
  tasks?: WritingTask[];
  update?: Dispatch<SetStateAction<WritingTask[]>>;
} & HTMLProps<HTMLDivElement>;

export const WritingTaskFilter: FC<WritingTaskFilterProps> = ({
  tasks = EMPTY_TASKS,
  update,
  ...props
}) => {
  const { t } = useTranslation();
  const { keywords, groups } = useMemo(() => {
    const keywords = extractKeywords(tasks);
    return { keywords, groups: groupByCategory(keywords) };
  }, [tasks]);
  const categoryPrefixes = useMemo(
    () =>
      Object.keys(groups)
        .filter((prefix) => prefix !== "domain")
        .toSorted((a, b) =>
          t(`select_task.${a}`).localeCompare(t(`select_task.${b}`))
        ),
    [groups, t]
  );

  const [search, setSearch] = useState<string>("");
  const [activeKeywords, setActiveKeywords] = useState<string[]>([]);

  useEffect(() => {
    const term = search.toLowerCase();
    update?.(
      tasks
        ?.filter(
          (task) =>
            activeKeywords.length === 0 || hasKeywords(task, activeKeywords)
        )
        .filter((task) => {
          if (!search) return true;
          if (
            task.info.keywords?.some((key) => key.toLowerCase().includes(term))
          )
            return true;
          if (task.info.name.toLowerCase().includes(term)) return true;
          if (task.rules.name.toLowerCase().includes(term)) return true;
          if (task.rules.overview.toLowerCase().includes(term)) return true;
          return false;
        }) ?? []
    );
  }, [tasks, activeKeywords, search, update]);

  const selectAll = useCallback(
    (prefix: string) => {
      prefix = `${prefix}:`;
      const keys = keywords.filter((key) => key.startsWith(prefix));
      setActiveKeywords((activeKeywords) => [
        ...activeKeywords.filter((key) => !key.startsWith(prefix)),
        ...keys,
      ]);
    },
    [keywords]
  );
  const selectNone = (prefix: string) => {
    prefix = `${prefix}:`;
    setActiveKeywords((activeKeywords) =>
      activeKeywords.filter((key) => !key.startsWith(prefix))
    );
  };
  const toggle = (key: string) =>
    setActiveKeywords((activeKeywords) =>
      activeKeywords.includes(key)
        ? activeKeywords.filter((active) => active !== key)
        : [...activeKeywords, key]
    );
  const selectDomain = (domain: string) => {
    setActiveKeywords((activeKeywords) => [
      ...activeKeywords.filter((key) => !hasPrefix("domain", key)),
      ...(hasPrefix("domain", domain) ? [domain] : []),
    ]);
  };

  const controlId = useId();

  return (
    <div {...props}>
      <header>
        <h5>
          <FilterIcon className="text-dark" />
          {t("select_task.filters")}
        </h5>
      </header>
      <InputGroup>
        <FloatingLabel label={t("select_task.label")} controlId={controlId}>
          <Form.Control
            placeholder={t("select_task.placeholder")}
            onChange={(evt) => setSearch(evt.target.value)}
            // disabled={isLoading}
            value={search}
          />
        </FloatingLabel>
        <Button variant="secondary" onClick={() => setSearch("")}>
          <FontAwesomeIcon icon={faX} />
        </Button>
      </InputGroup>
      {categoryPrefixes.map((prefix) => (
        <CategoryKeywords
          key={prefix}
          prefix={prefix}
          title={t(`select_task.${prefix}`)}
          keywords={keywords}
          activeKeywords={activeKeywords}
          toggle={toggle}
          selectAll={() => selectAll(prefix)}
          selectNone={() => selectNone(prefix)}
        />
      ))}
      {groups.domain && (
        <FloatingLabel label={t("select_task.domain")}>
          <select
            className="form-select"
            onChange={(evt) => selectDomain(evt.target.value)}
            aria-label={t("select_task.domain")}
            value={activeKeywords.find((key) => hasPrefix("domain", key)) || ""}
          >
            <option value="">{t("select_task.domain_null")}</option>
            {groups.domain.map((domain) => (
              <option key={domain} value={domain}>
                {getKeyword("domain", domain)}
              </option>
            ))}
          </select>
        </FloatingLabel>
      )}
    </div>
  );
};
