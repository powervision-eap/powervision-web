import { SkeletonTableRow } from '@/components/ui';

export default function ProblemCategoriesLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-8 w-52 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-10 w-36 animate-pulse rounded-xl bg-secondary-200" />
      </div>
      <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
        <table className="w-full">
          <tbody>
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonTableRow key={i} cols={4} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
