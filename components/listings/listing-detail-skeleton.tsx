export function ListingDetailSkeleton() {
  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section animate-pulse">
      <div className="h-5 w-44 rounded-sm bg-surface-subtle" />
      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border flex flex-col lg:flex-row gap-gutter-xl">
          <div className="w-full lg:w-40 h-32 rounded-md bg-surface-subtle shrink-0" />
          <div className="flex-1 space-y-gutter-md">
            <div className="h-8 w-72 max-w-full rounded-sm bg-surface-subtle" />
            <div className="h-4 w-40 rounded-sm bg-surface-subtle" />
            <div className="h-4 w-56 rounded-sm bg-surface-subtle" />
          </div>
        </div>
        <div className="lg:grid lg:grid-cols-3">
          <div className="lg:col-span-2 p-gutter-xl space-y-gutter-md">
            <div className="h-10 w-full rounded-sm bg-surface-subtle" />
            <div className="h-64 w-full rounded-sm bg-surface-subtle" />
          </div>
          <AsideSkeleton />
        </div>
      </section>
    </div>
  );
}

function AsideSkeleton() {
  return (
    <aside className="p-gutter-xl border-t lg:border-t-0 lg:border-l border-border space-y-gutter-md">
      <div className="h-6 w-32 rounded-sm bg-surface-subtle" />
      <div className="h-10 w-full rounded-sm bg-surface-subtle" />
      <div className="h-24 w-full rounded-sm bg-surface-subtle" />
    </aside>
  );
}