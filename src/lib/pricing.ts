import {
  FUELS,
  type Cap,
  type Fuel,
  type FuelCaps,
  type PriceReport,
  type ShownPrice,
  type Station,
  type StationWithPrices,
} from "./types";

/** Company prices stay valid this long, unless a newer cap replaces them. */
export const COMPANY_MAX_AGE_DAYS = 30;
/** Driver reports stay valid this long. */
export const DRIVER_MAX_AGE_DAYS = 7;
/** Reports below this share of the cap are rejected as typos. */
export const MIN_SHARE_OF_CAP = 0.7;

const DAY = 86_400_000;

/**
 * The cap in force for each fuel at `now`. A Board decision can leave a fuel
 * out (early 2026 decisions skip LPG), so each fuel takes the newest decision
 * that set it.
 */
export function currentCaps(caps: Cap[], now: Date = new Date()): FuelCaps {
  const out: FuelCaps = {};
  const past = caps
    .filter((c) => new Date(c.effectiveAt).getTime() <= now.getTime())
    .sort((a, b) => b.effectiveAt.localeCompare(a.effectiveAt));
  for (const fuel of FUELS) {
    const decision = past.find((c) => c[fuel] !== null);
    if (decision) out[fuel] = { price: decision[fuel]!, effectiveAt: decision.effectiveAt, sourceUrl: decision.sourceUrl };
  }
  return out;
}

/** Why a reported price is rejected, or null when it is acceptable. */
export function validatePrice(price: number, cap: number | null): string | null {
  if (!Number.isFinite(price) || price <= 0) return "Çmimi nuk është i vlefshëm.";
  if (price > 500) return "Çmimi duket shumë i lartë.";
  if (cap !== null) {
    if (price > cap) return `Çmimi është mbi tavanin zyrtar (${cap} lekë).`;
    if (price < cap * MIN_SHARE_OF_CAP) return "Çmimi duket shumë i ulët krahasuar me tavanin.";
  }
  return null;
}

/** A report counts if it is recent, newer than the cap in force, and not above it. */
function isFresh(report: PriceReport, caps: FuelCaps, now: Date): boolean {
  const at = new Date(report.reportedAt).getTime();
  const cap = caps[report.fuel];
  if (cap && at < new Date(cap.effectiveAt).getTime()) return false;
  const maxAge = report.source === "company" ? COMPANY_MAX_AGE_DAYS : DRIVER_MAX_AGE_DAYS;
  if (now.getTime() - at > maxAge * DAY) return false;
  return !cap || report.price <= cap.price;
}

function latest(reports: PriceReport[]): PriceReport | undefined {
  return reports.reduce<PriceReport | undefined>(
    (best, r) => (!best || r.reportedAt > best.reportedAt ? r : best),
    undefined,
  );
}

/**
 * Picks the price to show for each fuel at one station: a fresh company
 * price first, then a fresh driver report, then the official cap.
 */
export function shownPrices(
  station: Station,
  reports: PriceReport[],
  caps: FuelCaps,
  now: Date = new Date(),
): Partial<Record<Fuel, ShownPrice>> {
  const out: Partial<Record<Fuel, ShownPrice>> = {};
  for (const fuel of FUELS) {
    const fresh = reports.filter((r) => r.stationId === station.id && r.fuel === fuel && isFresh(r, caps, now));
    const pick = latest(fresh.filter((r) => r.source === "company")) ?? latest(fresh.filter((r) => r.source === "driver"));
    if (pick) {
      out[fuel] = { fuel, price: pick.price, source: pick.source, updatedAt: pick.reportedAt };
      continue;
    }
    if (fuel === "lpg" && !station.hasLpg) continue;
    const cap = caps[fuel];
    if (cap) out[fuel] = { fuel, price: cap.price, source: "cap", updatedAt: cap.effectiveAt };
  }
  return out;
}

export function withPrices(
  stations: Station[],
  reports: PriceReport[],
  caps: FuelCaps,
  now: Date = new Date(),
): StationWithPrices[] {
  const byStation = new Map<string, PriceReport[]>();
  for (const r of reports) {
    const list = byStation.get(r.stationId);
    if (list) list.push(r);
    else byStation.set(r.stationId, [r]);
  }
  return stations.map((s) => ({ ...s, prices: shownPrices(s, byStation.get(s.id) ?? [], caps, now) }));
}

/** Stations that sell the fuel, cheapest first; real prices beat cap fallbacks on ties. */
export function cheapestFirst(stations: StationWithPrices[], fuel: Fuel): StationWithPrices[] {
  const rank = { company: 0, driver: 1, cap: 2 } as const;
  return stations
    .filter((s) => s.prices[fuel])
    .sort((a, b) => {
      const pa = a.prices[fuel]!;
      const pb = b.prices[fuel]!;
      return pa.price - pb.price || rank[pa.source] - rank[pb.source] || a.name.localeCompare(b.name, "sq");
    });
}

/** Average of the prices shown for a fuel, counting only stations with a real (non-cap) price. */
export function averageReported(stations: StationWithPrices[], fuel: Fuel): { average: number; count: number } | null {
  const real = stations.map((s) => s.prices[fuel]).filter((p): p is ShownPrice => !!p && p.source !== "cap");
  if (real.length === 0) return null;
  const sum = real.reduce((acc, p) => acc + p.price, 0);
  return { average: Math.round((sum / real.length) * 10) / 10, count: real.length };
}
