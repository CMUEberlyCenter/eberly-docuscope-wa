import { Skeleton } from "#components/ui/skeleton.tsx"

/**
 * Placeholder matching `DeleteOrganization` while the delete permission resolves.
 */
export function DeleteOrganizationSkeleton() {
  return (
    <div className="tw:flex tw:flex-col tw:gap-4 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between">
      <div className="tw:flex tw:flex-col tw:gap-1">
        <Skeleton className="tw:h-3.5 tw:w-40 tw:rounded-md" />
        <Skeleton className="tw:h-3 tw:w-64 tw:rounded-md" />
      </div>

      <Skeleton className="tw:h-8 tw:w-36 tw:shrink-0 tw:rounded-md" />
    </div>
  )
}
