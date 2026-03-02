// Co-located guard: Next.js requires layout.tsx per route segment.
// Logic lives in assertAdminRole() in @/lib/server-auth.
import { assertAdminRole } from '@/lib/server-auth';

export default async function AdminSettingLayout({ children }: { children: React.ReactNode }) {
  await assertAdminRole();
  return <>{children}</>;
}
