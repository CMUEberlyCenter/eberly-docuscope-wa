import type { ComponentProps } from "react"

import { Skeleton } from "#components/ui/skeleton.tsx"
import { cn } from "cn"
import {
  OrganizationLogo,
  type OrganizationLogoSize
} from "./organization-logo"

export type OrganizationViewSkeletonProps = {
  className?: string
  hideSlug?: boolean
  size?: OrganizationLogoSize
}

/**
 * Placeholder matching `OrganizationView` while organization data loads.
 */
export function OrganizationViewSkeleton({
  className,
  hideSlug,
  size = "md",
  ...props
}: OrganizationViewSkeletonProps & ComponentProps<"div">) {
  return (
    <div
      className={cn("tw:flex tw:min-w-0 tw:items-center tw:gap-2", className)}
      {...props}
    >
      <OrganizationLogo
        isPending
        className={size === "sm" ? "size-5" : undefined}
        size={size === "lg" ? "md" : "sm"}
      />

      <div className="tw:flex tw:flex-col tw:min-w-0 tw:gap-1">
        <Skeleton className="tw:h-3.5 tw:w-20 tw:rounded-md" />

        {!hideSlug && <Skeleton className="tw:h-3 tw:w-28 tw:rounded-md" />}
      </div>
    </div>
  )
}
