import ClipboardIcon from "#assets/icons/clipboard_icon.svg?react";
import { Button } from "#components/ui/button.tsx";
import classNames from "classnames";
import type { ComponentProps, FC } from "react";
import { Translation } from "react-i18next";

/**
 * Icon button component for displaying a button with a clipboard icon.
 * ```tsx
 * <ClipboardIconButton onClick={() => {}} />
 * ```
 */
export const ClipboardIconButton: FC<ComponentProps<typeof Button>> = ({
  className,
  ...props
}) => (
  <Translation>
    {(t) => (
      <Button
        {...props}
        variant="outline"
        size="icon-sm"
        className={classNames("text-primary", className, "border-0")}
        title={t("clipboard")}
      >
        <ClipboardIcon />
        <span className="tw:sr-only">{t("clipboard")}</span>
      </Button>
    )}
  </Translation>
);
