export function PartnerDetailSkeleton() {
  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section animate-pulse">
      <div className="h-5 w-40 rounded-sm bg-surface-subtle" />
      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border flex gap-gutter-lg">
          <div className="w-14 h-14 rounded-lg bg-surface-subtle shrink-0" />
          <div className="flex-1 space-y-gutter-sm">
            <div className="h-7 w-64 max-w-full rounded-sm bg-surface-subtle" />
            <div className="h-4 w-48 rounded-sm bg-surface-subtle" />
          </div>
        </div>
        <div className="p-gutter-xl space-y-gutter-md">
          <div className="h-10 w-full rounded-sm bg-surface-subtle" />
          <div className="h-48 w-full rounded-sm bg-surface-subtle" />
        </div>
      </section>
    </div>
  );
}