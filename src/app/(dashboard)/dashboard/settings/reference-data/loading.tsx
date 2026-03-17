import { SkeletonTableRow } from '@/components/ui';

export default function ReferenceDataLoading() {
  return (
    <div className="space-y-6">
      {/* PageHeader skeleton */}
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
          <div className="mt-2 h-4 w-72 animate-pulse rounded-xl bg-secondary-100" />
        </div>
        <div className="h-10 w-28 animate-pulse rounded-xl bg-secondary-200" />
      </div>
      {/* Filter bar skeleton */}
      <div className="flex gap-3">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-secondary-100" />
        <div className="h-10 w-48 animate-pulse rounded-xl bg-secondary-100" />
      </div>
      {/* Table skeleton */}
      <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
        <table className="w-full">
          <tbody>
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonTableRow key={i} cols={7} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
