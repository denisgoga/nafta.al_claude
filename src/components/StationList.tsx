import { ChevronRight, Clock, Flame } from "lucide-react";
import Link from "next/link";
import { CITY_BY_SLUG } from "@/lib/cities";
import { companyOf, type Snapshot } from "@/lib/data/snapshot";
import { formatLek } from "@/lib/format";
import type { Fuel, StationWithPrices } from "@/lib/types";
import { Monogram, SourcePill } from "./ui";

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
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">
        Ende nuk ka stacione me këtë karburant këtu.
      </div>
    );
  }
  const cap = snapshot.capsNow[fuel];
  return (
    <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-card)]">
      {shown.map((s, i) => {
        const company = companyOf(snapshot, s.companySlug);
        const price = s.prices[fuel]!;
        const below = cap && price.source !== "cap" ? Math.round((cap.price - price.price) * 10) / 10 : 0;
        return (
          <li key={s.id}>
            <Link href={`/stacioni/${s.id}`} className="group flex items-center gap-3 px-4 py-3.5 transition hover:bg-slate-50 sm:gap-4 sm:px-5">
              <span className="tabular hidden w-5 shrink-0 text-right text-sm font-medium text-slate-400 sm:block">{i + 1}</span>
              <Monogram company={company} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{s.name}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                  <span className="truncate">
                    {company.name} · {CITY_BY_SLUG.get(s.citySlug)?.name ?? s.citySlug}
                  </span>
                  {s.open24h && (
                    <span className="inline-flex items-center gap-0.5 text-xs">
                      <Clock className="h-3 w-3" /> 24/7
                    </span>
                  )}
                  {s.hasLpg && fuel !== "lpg" && (
                    <span className="inline-flex items-center gap-0.5 text-xs">
                      <Flame className="h-3 w-3" /> Gaz
                    </span>
                  )}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <span className={`tabular font-display text-lg font-bold sm:text-xl ${below > 0 ? "text-cheap" : ""}`}>{formatLek(price.price)}</span>
                <span className="flex items-center gap-1.5">
                  {below > 0 && <span className="text-[11px] font-semibold text-cheap">−{below}</span>}
                  <SourcePill source={price.source} updatedAt={price.updatedAt} now={snapshot.generatedAt} />
                </span>
              </span>
              <ChevronRight className="hidden h-5 w-5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500 sm:block" />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
