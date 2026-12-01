import type { FC } from "react";
import { Logo } from "../Logo/Logo";

/**
 * Header component for displaying the stage title and logo.
 * ```tsx
 * <StageHeader title="Review" />
 * ```
 */
export const StageHeader: FC<{
  /** The title of the stage. */
  title: string;
  /** Optional user profile button. */
  user?: React.ReactNode;
}> = ({ title, user }) => (
  <header>
    <nav
      className="tw:border-b-2 tw:py-1 tw:px-3 tw:mb-1 tw:mt-0 tw:flex tw:items-baseline tw:justify-between"
      style={{ height: 48 }}
    >
      <div className="tw:text-lg tw:font-semibold tw:text-primary">{title}</div>
      <div className="tw:text-2xl">
        <Logo />
      </div>
      {user}
    </nav>
  </header>
);
