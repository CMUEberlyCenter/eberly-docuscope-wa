"use client"

import { Item, ItemContent, ItemMedia } from "#components/ui/item.tsx"
import { Skeleton } from "#components/ui/skeleton.tsx"

/**
 * Placeholder row matching `UserInvitationRow` while invitations load.
 */
export function UserInvitationRowSkeleton() {
  return (
    <Item>
      <ItemMedia>
        <Skeleton className="tw:size-10 tw:shrink-0 tw:rounded-md" />
      </ItemMedia>
      <ItemContent>
        <Skeleton className="tw:h-4 tw:w-40 tw:rounded-md" />
        <Skeleton className="tw:h-3 tw:w-28 tw:rounded-md" />
      </ItemContent>
    </Item>
  )
}
