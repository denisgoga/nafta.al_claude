import Link from "next/link";
import { CITY_BY_SLUG } from "@/lib/cities";
import type { Snapshot } from "@/lib/data/snapshot";
import { companyOf } from "@/lib/data/snapshot";
import type { Fuel, StationWithPrices } from "@/lib/types";
import { Price } from "./Price";

/** Stations with their price for one fuel, in the order given. */
export function StationList({
  stations,
  fuel,
  snapshot,
  limit,
}: {
  stations: StationWithPrices[];
  fuel: Fuel;
  snapshot: Snapshot;
  limit?: number;
}) {
  const shown = limit ? stations.slice(0, limit) : stations;
  if (shown.length === 0) {
    return <p className="rounded-lg border border-dashed border-line bg-white p-6 text-center text-muted">Ende nuk ka stacione këtu.</p>;
  }
  return (
    <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
      {shown.map((s, i) => {
        const company = companyOf(snapshot, s.companySlug);
        return (
          <li key={s.id}>
            <Link href={`/stacioni/${s.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-brand-soft/50">
              <span className="tabular w-6 shrink-0 text-sm text-muted">{i + 1}</span>
              <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: company.color }} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{s.name}</span>
                <span className="block truncate text-sm text-muted">
                  {company.name} · {CITY_BY_SLUG.get(s.citySlug)?.name ?? s.citySlug}
                  {s.open24h && " · 24/7"}
                </span>
              </span>
              <Price price={s.prices[fuel]!} cap={snapshot.capsNow[fuel]} now={snapshot.generatedAt} />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
