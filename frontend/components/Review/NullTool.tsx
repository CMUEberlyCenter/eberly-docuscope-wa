import ReviewIcon from "#assets/icons/review_icon.svg?react";
import classNames from "classnames";
import { FC, HTMLProps } from "react";
import Stack from "react-bootstrap/Stack";

/** No selected tool component. */
export const NullTool: FC<HTMLProps<HTMLDivElement> & { text: string }> = ({
  className,
  text,
  ...props
}) => (
  <article
    {...props}
    className={classNames(
      className,
      "container-fluid tw:grow tw:overflow-auto tw:flex tw:flex-col position-relative"
    )}
  >
    <Stack className="position-absolute top-50 start-50 translate-middle w-75">
      <ReviewIcon className="mx-auto text-primary md-icon" />
      <span className="mx-auto tw:text-center">{text}</span>
    </Stack>
  </article>
);
