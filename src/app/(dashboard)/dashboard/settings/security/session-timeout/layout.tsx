// Co-located guard: permission-based access control for session-timeout settings route.
// Middleware JWT check covers admin-only routes; this layout uses assertPermission()
// for fine-grained module permission checks per role.
import { assertPermission } from '@/lib/server-auth';

export default async function SessionTimeoutLayout({ children }: { children: React.ReactNode }) {
  await assertPermission('settings_management', 'navigate');
  return <>{children}</>;
}
