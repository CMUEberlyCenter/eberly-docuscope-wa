import { redirect } from 'vike/abort';
import type { PageContextServer } from 'vike/types';

export async function guard(pageContext: PageContextServer) {
  const { urlPathname, routeParams } = pageContext;

  // Clean trailing slashes to accurately match /myprose/123/review or /myprose/123/review/
  const normalizedPath = urlPathname.replace(/\/$/, '');

  if (normalizedPath === `/myprose/${routeParams.id}/review`) {
    // Automatically redirect to the default tab page
    throw redirect(`/myprose/${routeParams.id}/review/big_picture`);
  }
}
