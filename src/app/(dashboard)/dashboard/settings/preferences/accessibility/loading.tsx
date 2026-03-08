import { Skeleton } from '@/components/ui';

export default function AccessibilityPreferencesLoading() {
  return (
    <div className="max-w-3xl space-y-6">
      <Skeleton className="h-8 w-36" />
      <div className="space-y-4 rounded-2xl border-2 border-secondary-100 bg-ivory p-6">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-48" />
      </div>
    </div>
  );
}
