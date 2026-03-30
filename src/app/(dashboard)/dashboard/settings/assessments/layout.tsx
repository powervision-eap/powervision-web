// Co-located guard: permission-based access control for assessments settings route.
// Replaces the former middleware adminOnlyRoutes entry — see src/middleware.ts.
// Note: routes still guarded via middleware JWT check are listed in adminOnlyRoutes
// in src/middleware.ts. This layout uses assertPermission() for fine-grained module
// permission checks that the middleware JWT payload cannot express.
import { assertPermission } from '@/lib/server-auth';

export default async function AssessmentsLayout({ children }: { children: React.ReactNode }) {
  await assertPermission('assessments', 'navigate');
  return <>{children}</>;
}
