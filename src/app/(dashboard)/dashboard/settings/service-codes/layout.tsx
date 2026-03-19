// Co-located guard: permission-based access control for service-codes settings route.
// Replaces the former middleware adminOnlyRoutes entry — see src/middleware.ts.
// Note: routes still guarded via middleware JWT check are listed in adminOnlyRoutes
// in src/middleware.ts. This layout uses assertPermission() for fine-grained module
// permission checks that the middleware JWT payload cannot express.
import { assertPermission } from '@/lib/server-auth';

export default async function ServiceCodesLayout({ children }: { children: React.ReactNode }) {
  await assertPermission('settings_management', 'navigate');
  return <>{children}</>;
}
