import { Skeleton } from "#components/ui/skeleton.tsx"
import { TableCell, TableRow } from "#components/ui/table.tsx"
import { UserView } from "../user/user-view"
import type { ReactNode } from "react"

/** Placeholder cells for the table's current visible columns. */
export function OrganizationTableRowSkeleton({
  columnIds
}: {
  columnIds: readonly string[]
}) {
  const cells: Record<string, ReactNode> = {
    select: <Skeleton className="tw:size-4 tw:rounded-md" />,
    user: <UserView isPending />,
    email: <Skeleton className="tw:h-4 tw:w-48 tw:rounded-md" />,
    createdAt: <Skeleton className="tw:h-4 tw:w-36 tw:rounded-md" />,
    role: <Skeleton className="tw:h-4 tw:w-16 tw:rounded-md" />,
    teams: <Skeleton className="tw:h-4 tw:w-24 tw:rounded-md" />,
    status: <Skeleton className="tw:h-4 tw:w-14 tw:rounded-full" />,
    actions: (
      <div className="tw:flex tw:justify-end">
        <Skeleton className="tw:size-8 tw:rounded-md" />
      </div>
    )
  }
  return (
    <TableRow>
      {columnIds.map((id) => (
        <TableCell key={id}>{cells[id]}</TableCell>
      ))}
    </TableRow>
  )
}
