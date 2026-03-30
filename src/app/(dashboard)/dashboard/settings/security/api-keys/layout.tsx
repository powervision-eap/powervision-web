// Admin-only: API Keys are system-wide credentials.
// Middleware JWT check covers /dashboard/* auth; this layout uses assertAdminRole()
// for server-side admin gating. Non-admins are redirected to /dashboard.
import { assertAdminRole } from '@/lib/server-auth';

export default async function ApiKeysLayout({ children }: { children: React.ReactNode }) {
  await assertAdminRole();
  return <>{children}</>;
}
