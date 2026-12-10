import { Info } from "lucide-react";
import Link from "next/link";
import { getSnapshot } from "@/lib/data/snapshot";
import { formatDate, formatLek } from "@/lib/format";
import { FUEL_LABEL } from "@/lib/fuels";
import { fuelSegment } from "@/lib/params";
import { averageReported, cheapestFirst } from "@/lib/pricing";
import type { Fuel, StationWithPrices } from "@/lib/types";
import { FuelTabs } from "./FuelTabs";
import { StationList } from "./StationList";
import { Container, PageHeader, type Crumb } from "./ui";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
      <p className="tabular mt-1 font-display text-2xl font-bold">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** Title band, fuel switcher, key numbers and the cheapest-first list. */
export async function FuelListPage({
  crumbs,
  title,
  subtitle,
  fuel,
  filter,
  basePath,
  limit,
  chips,
}: {
  crumbs: Crumb[];
  title: string;
  subtitle?: string;
  fuel: Fuel;
  filter: (s: StationWithPrices) => boolean;
  /** Path the fuel tabs append the fuel segment to, or null for the national lists. */
  basePath: string | null;
  limit?: number;
  chips?: { href: string; label: string }[];
}) {
  const snapshot = await getSnapshot();
  const stations = cheapestFirst(snapshot.stations.filter(filter), fuel);
  const cap = snapshot.capsNow[fuel];
  const avg = averageReported(stations, fuel);
  const cheapest = stations.find((s) => s.prices[fuel]!.source !== "cap");

  return (
    <>
      <PageHeader crumbs={crumbs} title={title} subtitle={subtitle}>
        <FuelTabs active={fuel} hrefFor={basePath ? (f) => `${basePath}${fuelSegment(f)}` : undefined} />
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Tavani zyrtar" value={cap ? formatLek(cap.price) : "–"} hint={cap ? `që nga ${formatDate(cap.effectiveAt)}` : undefined} />
          <Stat label="Mesatarja reale" value={avg ? formatLek(avg.average) : "–"} hint={avg ? `nga ${avg.count} stacione` : "ende pa raporte"} />
          <Stat label="Më e lira" value={cheapest ? formatLek(cheapest.prices[fuel]!.price) : "–"} hint={cheapest?.name} />
          <Stat label="Stacione" value={String(stations.length)} hint={FUEL_LABEL[fuel].toLowerCase()} />
        </div>
      </PageHeader>
      <Container className="mt-8 space-y-4">
        {chips && chips.length > 0 && (
          <nav aria-label="Qytetet" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {chips.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="whitespace-nowrap rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium transition hover:border-brand hover:text-brand"
              >
                {c.label}
              </Link>
            ))}
          </nav>
        )}
        {!avg && (
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            Ende nuk ka çmime të raportuara këtu, prandaj shfaqet tavani zyrtar. Ishe në një stacion? Hape dhe raporto çmimin.
          </p>
        )}
        <StationList stations={stations} fuel={fuel} snapshot={snapshot} limit={limit} />
        {limit && stations.length > limit && <p className="text-sm text-muted">Shfaqen {limit} të parat. Zgjidh një qytet për listën e plotë.</p>}
      </Container>
    </>
  );
}
