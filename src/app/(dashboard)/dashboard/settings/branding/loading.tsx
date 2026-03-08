import { Skeleton } from '@/components/ui';

export default function BrandingLoading() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
      <div className="space-y-4 rounded-2xl border-2 border-secondary-100 bg-ivory p-6">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="space-y-4 rounded-2xl border-2 border-secondary-100 bg-ivory p-6">
        <Skeleton className="h-5 w-24" />
        <div className="flex gap-4">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    </div>
  );
}
