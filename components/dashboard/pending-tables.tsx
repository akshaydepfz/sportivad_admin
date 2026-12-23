import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { pendingListings, pendingPartners } from "@/lib/dashboard-data";

export function PendingPartnersTable() {
  return (
    <article className="bg-surface border border-border rounded-lg overflow-hidden flex flex-col">
      <header className="px-gutter-xl py-gutter-lg border-b border-border flex items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-title text-title-sm text-on-surface">Pending Partner Applications</h2>
          <p className="font-body text-body-sm text-muted-text">
            New partner onboarding requests awaiting KYC.
          </p>
        </div>
        <Button variant="secondary">View All</Button>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-border bg-surface-subtle">
              {[
                "Partner / Business Name",
                "Category",
                "Location",
                "Submitted Date",
                "Status",
                "Action",
              ].map((col) => (
                <th
                  key={col}
                  scope="col"
                  className="px-gutter-md py-gutter-md font-label text-label-md text-muted-text whitespace-nowrap first:pl-gutter-xl last:pr-gutter-xl last:text-right"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pendingPartners.map((row) => (
              <tr
                key={row.name}
                className="hover:bg-background transition-colors duration-(--duration-state-change)"
              >
                <td className="px-gutter-xl py-gutter-md font-label text-label-lg text-on-surface">
                  {row.name}
                </td>
                <td className="px-gutter-sm py-gutter-md font-body text-body-sm text-muted-text">
                  {row.category}
                </td>
                <td className="px-gutter-sm py-gutter-md font-body text-body-sm text-on-surface">
                  {row.location}
                </td>
                <td className="px-gutter-sm py-gutter-md font-body text-body-sm text-muted-text">
                  {row.submitted}
                </td>
                <td className="px-gutter-sm py-gutter-md">
                  <Badge variant="warning" dot>
                    Under Review
                  </Badge>
                </td>
                <td className="px-gutter-xl py-gutter-md text-right">
                  <Button variant="secondary" className="py-1">
                    View Details
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

export function PendingListingsPanel() {
  return (
    <article className="bg-surface border border-border rounded-lg flex flex-col">
      <header className="px-gutter-xl py-gutter-lg border-b border-border">
        <h2 className="font-title text-title-sm text-on-surface">Pending Listing Reviews</h2>
        <p className="font-body text-body-sm text-muted-text">
          Recent venue and adventure submissions.
        </p>
      </header>
      <ul className="divide-y divide-border">
        {pendingListings.map((item) => (
          <li
            key={item.title}
            className="px-gutter-xl py-gutter-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md hover:bg-background transition-colors"
          >
            <div className="min-w-0">
              <p className="font-label text-label-lg text-on-surface truncate">{item.title}</p>
              <p className="font-body text-body-sm text-muted-text truncate">{item.meta}</p>
            </div>
            <Button variant="secondary" className="shrink-0 py-1.5">
              Review
            </Button>
          </li>
        ))}
      </ul>
    </article>
  );
}