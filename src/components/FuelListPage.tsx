import Link from "next/link";
import { getSnapshot } from "@/lib/data/snapshot";
import { formatDate, formatLek } from "@/lib/format";
import { FUEL_LABEL } from "@/lib/fuels";
import { averageReported, cheapestFirst } from "@/lib/pricing";
import { fuelSegment } from "@/lib/params";
import type { Fuel, StationWithPrices } from "@/lib/types";
import { FuelTabs } from "./FuelTabs";
import { StationList } from "./StationList";

/** A heading, fuel tabs and the cheapest-first list for a set of stations. */
export async function FuelListPage({
  title,
  intro,
  fuel,
  filter,
  basePath,
  limit,
  children,
}: {
  title: string;
  intro?: string;
  fuel: Fuel;
  filter: (s: StationWithPrices) => boolean;
  /** Path the fuel tabs append the fuel segment to, or null for the national lists. */
  basePath: string | null;
  limit?: number;
  children?: React.ReactNode;
}) {
  const snapshot = await getSnapshot();
  const stations = cheapestFirst(snapshot.stations.filter(filter), fuel);
  const cap = snapshot.capsNow[fuel];
  const avg = averageReported(stations, fuel);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {intro && <p className="mt-1 text-muted">{intro}</p>}
      </div>
      <FuelTabs active={fuel} hrefFor={basePath ? (f) => `${basePath}${fuelSegment(f)}` : undefined} />
      <p className="text-sm text-muted">
        {FUEL_LABEL[fuel]}: {stations.length} stacione.
        {cap && ` Tavani zyrtar ${formatLek(cap.price)} që nga ${formatDate(cap.effectiveAt)}.`}
        {avg && ` Mesatarja e raportuar ${formatLek(avg.average)}.`}
      </p>
      {children}
      <StationList stations={stations} fuel={fuel} snapshot={snapshot} limit={limit} />
      {limit && stations.length > limit && <p className="text-sm text-muted">Shfaqen {limit} më të lirat. Zgjidh një qytet për listën e plotë.</p>}
      <p className="text-xs text-muted">
        Stacionet pa çmim të raportuar shfaqin tavanin zyrtar. <Link href="/rreth" className="underline">Si mblidhen çmimet?</Link>
      </p>
    </div>
  );
}
