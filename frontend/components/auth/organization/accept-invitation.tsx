import { getSafeRedirectTo } from "@better-auth-ui/core"
import type { OrganizationAuthClient } from "@better-auth-ui/core/plugins/organization"
import { useAuth, useAuthenticate, useAuthPlugin } from "@better-auth-ui/react"
import {
  useAcceptInvitation,
  useInvitation,
  useRejectInvitation
} from "@better-auth-ui/react/plugins/organization"
import type { Invitation } from "better-auth/client"
import { BriefcaseBusiness } from "lucide-react"

import { Button } from "#components/ui/button.tsx"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "#components/ui/card.tsx"
import { FieldDescription } from "#components/ui/field.tsx"
import { Skeleton } from "#components/ui/skeleton.tsx"
import { Spinner } from "#components/ui/spinner.tsx"
import { organizationPlugin } from "@better-auth-ui/core/plugins/organization"
import { UserAvatar } from "../user/user-avatar"
import { cn } from "cn"
import { useIsHydrated } from "../use-is-hydrated"

type UserInvitation = Invitation & { organizationName?: string }

export type AcceptInvitationProps = {
  className?: string
}

function isPendingInvitation(invitation: UserInvitation | undefined) {
  if (invitation?.status !== "pending") return false

  return new Date(invitation.expiresAt).getTime() > Date.now()
}

/**
 * Render the organization invitation addressed by the `invitationId` query
 * parameter and let the signed-in recipient accept or reject it directly.
 */
export function AcceptInvitation({ className }: AcceptInvitationProps) {
  const { authClient, navigate, redirectTo } = useAuth<OrganizationAuthClient>()
  const { localization, roles } = useAuthPlugin(organizationPlugin)
  const organizationAuthClient = authClient
  const isHydrated = useIsHydrated()
  const invitationId = isHydrated
    ? new URLSearchParams(window.location.search).get("invitationId")
    : null
  const session = useAuthenticate(organizationAuthClient)
  const invitationQuery = useInvitation(organizationAuthClient, {
    query: { id: invitationId ?? "" },
    enabled: Boolean(invitationId)
  })
  const invitation: UserInvitation | undefined =
    invitationQuery.data ?? undefined

  const returnToApplication = () => {
    navigate({
      to: getSafeRedirectTo(redirectTo, window.location.origin),
      replace: true
    })
  }

  const { mutate: acceptInvitation, isPending: isAccepting } =
    useAcceptInvitation(organizationAuthClient, {
      onSuccess: returnToApplication
    })
  const { mutate: rejectInvitation, isPending: isRejecting } =
    useRejectInvitation(organizationAuthClient, {
      onSuccess: returnToApplication
    })
  const isLoading =
    !isHydrated ||
    session.isPending ||
    !session.data ||
    (Boolean(invitationId) && invitationQuery.isPending)
  const isAvailable = isPendingInvitation(invitation)
  const organizationName =
    invitation?.organizationName || localization.organization
  const role = invitation
    ? (roles[invitation.role] ?? invitation.role)
    : localization.member

  return (
    <Card
      className={cn("tw:w-full tw:max-w-lg tw:gap-0 tw:overflow-hidden tw:p-0", className)}
    >
      <CardHeader className="tw:grid tw:justify-items-center tw:gap-5 tw:p-6 tw:text-center">
        <div className="tw:flex tw:size-16 tw:items-center tw:justify-center tw:rounded-full tw:bg-muted/50">
          <BriefcaseBusiness aria-hidden="true" className="tw:size-7" />
        </div>
        <div className="tw:grid tw:gap-1">
          <CardTitle className="tw:max-w-full tw:wrap-break-word tw:text-xl tw:font-semibold">
            {isLoading ? (
              <Skeleton className="tw:h-6 tw:w-48" />
            ) : isAvailable ? (
              organizationName
            ) : (
              localization.invitationUnavailable
            )}
          </CardTitle>
          <CardDescription>
            {localization.acceptInvitationTitle}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="tw:px-4 tw:pb-6 tw:sm:px-6">
        <div className="tw:grid tw:gap-5 tw:rounded-lg tw:bg-muted/50 tw:p-5">
          {isLoading ? (
            <Skeleton className="tw:h-10 tw:w-full" />
          ) : isAvailable ? (
            <>
              <FieldDescription>
                {localization.acceptInvitationDescription
                  .replace("{{organization}}", organizationName)
                  .replace("{{role}}", role)}
              </FieldDescription>
              <dl className="tw:grid tw:gap-1">
                <dt className="tw:text-sm tw:text-muted-foreground">
                  {localization.role}
                </dt>
                <dd className="tw:text-base tw:font-medium">{role}</dd>
              </dl>
            </>
          ) : (
            <FieldDescription>
              {localization.invitationUnavailableDescription}
            </FieldDescription>
          )}
          <div className="tw:flex tw:min-w-0 tw:items-center tw:gap-3">
            <UserAvatar
              user={session.data?.user}
              isPending={session.isPending}
            />
            {session.data ? (
              <div className="tw:grid tw:min-w-0 tw:gap-0.5">
                <p className="tw:wrap-break-word tw:text-sm tw:font-medium">
                  {session.data.user.name || session.data.user.email}
                </p>
                {session.data.user.name ? (
                  <p className="tw:break-all tw:text-sm tw:text-muted-foreground">
                    {session.data.user.email}
                  </p>
                ) : null}
              </div>
            ) : (
              <Skeleton className="tw:h-4 tw:w-40" />
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="tw:grid tw:grid-cols-2 tw:gap-3 tw:p-4 tw:sm:p-6">
        {isLoading ? (
          <>
            <Skeleton className="tw:h-11 tw:w-full" />
            <Skeleton className="tw:h-11 tw:w-full" />
          </>
        ) : isAvailable && invitation ? (
          <>
            <Button
              className="tw:h-11 tw:w-full"
              variant="secondary"
              disabled={isAccepting || isRejecting}
              onClick={() => {
                rejectInvitation({ invitationId: invitation.id })
              }}
            >
              {isRejecting ? <Spinner /> : null}
              {localization.rejectInvitation}
            </Button>
            <Button
              className="tw:h-11 tw:w-full"
              disabled={isAccepting || isRejecting}
              onClick={() => {
                acceptInvitation({ invitationId: invitation.id })
              }}
            >
              {isAccepting ? <Spinner /> : null}
              {localization.accept}
            </Button>
          </>
        ) : (
          <Button
            className="tw:col-span-2 tw:h-11 tw:w-full"
            onClick={returnToApplication}
          >
            {localization.return}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
