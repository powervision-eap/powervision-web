import { redirect } from 'next/navigation';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: 'noindex',
};

/**
 * Redirect /dashboard/users/new → /dashboard/users/invite
 *
 * Handles bookmarks, external links, or any reference to the
 * conventional "new" URL pattern so users land on the correct
 * invite page rather than a 404.
 */
export default function UsersNewRedirect() {
  redirect('/dashboard/users/invite');
}
