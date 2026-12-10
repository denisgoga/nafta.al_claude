import type { Metadata } from "next";
import { StationMap, type MapStation } from "@/components/StationMap";
import { companyOf, getSnapshot } from "@/lib/data/snapshot";
import type { Fuel } from "@/lib/types";

export const metadata: Metadata = { title: "Harta e stacioneve", description: "Të gjitha stacionet e karburantit në Shqipëri në hartë, me çmimet e sotme." };

export default async function MapPage() {
  const snapshot = await getSnapshot();
  const stations: MapStation[] = snapshot.stations.map((s) => ({
    id: s.id,
    name: s.name,
    company: companyOf(snapshot, s.companySlug).name,
    lat: s.lat,
    lon: s.lon,
    prices: Object.fromEntries(
      Object.entries(s.prices).map(([fuel, p]) => [fuel, [p.price, p.source !== "cap"]]),
    ) as Partial<Record<Fuel, [number, boolean]>>,
  }));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Harta</h1>
      <StationMap stations={stations} />
    </div>
  );
}
