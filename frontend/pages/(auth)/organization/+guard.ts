import { viewPaths } from '@better-auth-ui/core';
import { organizationPlugin } from '@better-auth-ui/core/plugins/organization';
import { redirect, render } from 'vike/abort';
import { PageContextServer } from 'vike/types';

const validOrganizationPaths = new Set([
  ...Object.values(organizationPlugin().viewPaths.organization ?? {}),
]);

export const guard = async ({
  auth,
  routeParams,
  urlPathname,
}: PageContextServer) => {
  if (!auth?.user) {
    const searchParams = new URLSearchParams({ redirectTo: urlPathname });
    throw redirect(`/auth/sign-in?${searchParams.toString()}`);
  }
  if (auth.user.role !== 'admin') {
    throw render(403, 'Forbidden');
  }
  if (!validOrganizationPaths.has(routeParams.view)) {
    throw render(404, `Invalid organization view: ${routeParams.view}`);
  }
  throw render(404);
  // return;
};
