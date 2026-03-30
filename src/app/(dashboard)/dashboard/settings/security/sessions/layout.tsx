// Admin-only: Active Sessions allows revoking other users' sessions.
// Middleware JWT check covers /dashboard/* auth; this layout uses assertAdminRole()
// for server-side admin gating. Non-admins are redirected to /dashboard.
import { assertAdminRole } from '@/lib/server-auth';

export default async function ActiveSessionsLayout({ children }: { children: React.ReactNode }) {
  await assertAdminRole();
  return <>{children}</>;
}
