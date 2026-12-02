import { type Column, type RowData, Subscribe } from "@tanstack/react-table"
import { ChevronUp } from "lucide-react"
import type { MouseEvent, ReactNode } from "react"

import { Button } from "#components/ui/button.tsx"
import { TableHead } from "#components/ui/table.tsx"
import { cn } from "cn"
import type { organizationTableFeatures } from "./organization-table"

export function OrganizationSortableTableHead<TData extends RowData>({
  children,
  column
}: {
  children: ReactNode
  column?: Column<typeof organizationTableFeatures, TData>
}) {
  if (!column) return <TableHead>{children}</TableHead>

  const onClick = column.getToggleSortingHandler()

  return (
    <Subscribe
      source={column.table.atoms.sorting}
      selector={() => [column.getIsSorted(), column.getSortIndex()] as const}
    >
      {([sortDirection, sortIndex]) => (
        <TableHead
          aria-sort={
            sortDirection === "asc"
              ? "ascending"
              : sortDirection === "desc"
                ? "descending"
                : "none"
          }
        >
          <Button
            className="tw:h-auto tw:w-full tw:justify-start tw:p-0 tw:font-medium tw:hover:bg-transparent"
            onClick={(event: MouseEvent<HTMLButtonElement>) => onClick?.(event)}
            size="sm"
            type="button"
            variant="ghost"
          >
            {children}

            {sortDirection ? (
              <>
                <ChevronUp
                  className={cn(
                    "tw:size-3 tw:transition-transform tw:duration-100 tw:ease-out",
                    sortDirection === "desc" && "tw:rotate-180"
                  )}
                />
                <span className="tw:text-muted-foreground tw:text-[10px] tw:tabular-nums">
                  {sortIndex + 1}
                </span>
              </>
            ) : null}
          </Button>
        </TableHead>
      )}
    </Subscribe>
  )
}
