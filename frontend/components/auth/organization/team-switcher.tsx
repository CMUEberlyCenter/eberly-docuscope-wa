import type {
  ListedUserTeam,
  OrganizationTeamsAuthClient
} from "@better-auth-ui/core/plugins/organization"
import { useAuth, useAuthPlugin } from "@better-auth-ui/react"
import {
  useListUserTeams,
  useSetActiveTeam
} from "@better-auth-ui/react/plugins/organization"
import { Check, ChevronsUpDown, Users } from "lucide-react"
import { type ReactElement, useState } from "react"
import { buttonVariants } from "#components/ui/button.tsx"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "#components/ui/dropdown-menu.tsx"
import { Skeleton } from "#components/ui/skeleton.tsx"
import { organizationPlugin } from "@better-auth-ui/core/plugins/organization"
import { cn } from "cn"

export type TeamSwitcherProps = {
  organizationId: string
  teamId?: string | null
  onTeamChange?: (team: ListedUserTeam | null) => void
  syncSession?: boolean
  allowClear?: boolean
  className?: string
  align?: "center" | "end" | "start"
  trigger?: ReactElement
}

export function TeamSwitcher({
  organizationId,
  teamId,
  onTeamChange,
  syncSession = false,
  allowClear = true,
  className,
  align,
  trigger
}: TeamSwitcherProps) {
  const { authClient } = useAuth<OrganizationTeamsAuthClient>()
  const { localization } = useAuthPlugin(organizationPlugin)
  const [open, setOpen] = useState(false)
  const teams = useListUserTeams(authClient, {
    query: { organizationId }
  })
  const setActiveTeam = useSetActiveTeam(authClient)
  const selectedTeam = teams.data?.find((team) => team.id === teamId)

  function selectTeam(team: ListedUserTeam | null) {
    onTeamChange?.(team)
    setOpen(false)

    if (syncSession) {
      setActiveTeam.mutate({ organizationId, teamId: team?.id ?? null })
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DropdownMenuTrigger>{trigger}</DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger
          className={cn(
            buttonVariants({ variant: "outline" }),
            "tw:justify-between tw:gap-3",
            className
          )}
          disabled={teams.isPending || setActiveTeam.isPending}
        >
          <span className="tw:flex tw:min-w-0 tw:items-center tw:gap-2">
            <Users className="tw:size-4 tw:shrink-0 tw:text-muted-foreground" />
            {teams.isPending ? (
              <Skeleton className="tw:h-4 tw:w-24" />
            ) : (
              <span className="tw:truncate">
                {selectedTeam?.name ?? localization.selectTeam}
              </span>
            )}
          </span>
          <ChevronsUpDown className="tw:size-4 tw:shrink-0 tw:text-muted-foreground" />
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent align={align} className="tw:min-w-56">
        {allowClear && (
          <DropdownMenuItem
            onClick={() => {
              selectTeam(null)
            }}
          >
            <span className="tw:min-w-0 tw:flex-1 tw:truncate">
              {localization.allTeams}
            </span>
            {!teamId && <Check className="tw:size-4" />}
          </DropdownMenuItem>
        )}
        {teams.data?.map((team) => (
          <DropdownMenuItem
            key={team.id}
            onClick={() => {
              selectTeam(team)
            }}
          >
            <span className="tw:min-w-0 tw:flex-1 tw:truncate">{team.name}</span>
            {team.id === teamId && <Check className="tw:size-4" />}
          </DropdownMenuItem>
        ))}
        {!teams.isPending && teams.data?.length === 0 && (
          <div className="tw:px-2 tw:py-1.5 tw:text-sm tw:text-muted-foreground">
            {localization.noTeams}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
