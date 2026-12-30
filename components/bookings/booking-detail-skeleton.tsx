export function BookingDetailSkeleton() {
  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section animate-pulse">
      <div className="h-5 w-44 rounded-sm bg-surface-subtle" />
      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border space-y-gutter-lg">
          <div className="h-8 w-64 max-w-full rounded-sm bg-surface-subtle" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 rounded-md bg-surface-subtle" />
            ))}
          </div>
        </div>
        <div className="lg:grid lg:grid-cols-3">
          <div className="lg:col-span-2 p-gutter-xl space-y-gutter-xl">
            <div className="h-48 rounded-lg bg-surface-subtle" />
            <div className="h-40 rounded-lg bg-surface-subtle" />
          </div>
          <aside className="p-gutter-xl border-t lg:border-t-0 lg:border-l border-border space-y-gutter-md">
            <div className="h-32 rounded-lg bg-surface-subtle" />
            <div className="h-24 rounded-lg bg-surface-subtle" />
          </aside>
        </div>
      </section>
    </div>
  );
}