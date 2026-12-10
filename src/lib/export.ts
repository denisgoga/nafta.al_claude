import { CITY_BY_SLUG } from "./cities";
import { companyOf, type Snapshot } from "./data/snapshot";
import { FUELS } from "./types";

export function exportRows(snapshot: Snapshot) {
  return snapshot.stations.map((s) => ({
    id: s.id,
    name: s.name,
    company: companyOf(snapshot, s.companySlug).name,
    city: CITY_BY_SLUG.get(s.citySlug)?.name ?? s.citySlug,
    lat: s.lat,
    lon: s.lon,
    prices: s.prices,
  }));
}

function csvCell(value: unknown): string {
  const text = value === undefined || value === null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(snapshot: Snapshot): string {
  const header = ["id", "name", "company", "city", "lat", "lon", ...FUELS.flatMap((f) => [`${f}_price`, `${f}_source`, `${f}_updated_at`])];
  const lines = exportRows(snapshot).map((r) =>
    [r.id, r.name, r.company, r.city, r.lat, r.lon, ...FUELS.flatMap((f) => [r.prices[f]?.price, r.prices[f]?.source, r.prices[f]?.updatedAt])]
      .map(csvCell)
      .join(","),
  );
  return [header.join(","), ...lines].join("\n") + "\n";
}
