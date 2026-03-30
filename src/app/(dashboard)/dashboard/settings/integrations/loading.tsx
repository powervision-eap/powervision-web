export default function IntegrationsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-40 animate-pulse rounded-xl bg-secondary-200" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-40 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="h-40 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    </div>
  );
}
