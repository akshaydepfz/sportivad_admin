export function PartnersListSkeleton() {
  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl animate-pulse">
      <div className="space-y-gutter-xs">
        <div className="h-9 w-48 rounded-sm bg-surface-subtle" />
        <div className="h-4 w-96 max-w-full rounded-sm bg-surface-subtle" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 rounded-lg bg-surface-subtle border border-border" />
        ))}
      </div>
      <div className="h-96 rounded-lg bg-surface-subtle border border-border" />
    </div>
  );
}