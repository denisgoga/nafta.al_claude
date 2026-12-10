import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CITIES } from "../cities";
import { INDEPENDENT } from "../companies";
import { COMPANY_MAX_AGE_DAYS, currentCaps, withPrices } from "../pricing";
import type { Cap, City, Company, FuelCaps, StationWithPrices } from "../types";
import { getStore } from "./index";

export const PRICES_TAG = "prices";

export interface Snapshot {
  stations: StationWithPrices[];
  caps: Cap[];
  /** Cap in force per fuel. */
  capsNow: FuelCaps;
  companies: Company[];
  cities: City[];
  generatedAt: string;
}

/** Everything the pages show, computed once and cached for a few minutes. */
export async function getSnapshot(): Promise<Snapshot> {
  "use cache";
  cacheTag(PRICES_TAG);
  cacheLife("minutes");

  const store = getStore();
  const now = new Date();
  const since = new Date(now.getTime() - COMPANY_MAX_AGE_DAYS * 86_400_000).toISOString();
  const [caps, stationsRaw, reports, companiesRaw] = await Promise.all([
    store.getCaps(),
    store.getStations(),
    store.getReportsSince(since),
    store.getCompanies(),
  ]);
  const capsNow = currentCaps(caps, now);
  const stations = withPrices(stationsRaw, reports, capsNow, now);

  const usedCompanies = new Set(stations.map((s) => s.companySlug));
  const companies = [...companiesRaw, INDEPENDENT]
    .filter((c, i, all) => usedCompanies.has(c.slug) && all.findIndex((x) => x.slug === c.slug) === i);
  const usedCities = new Set(stations.map((s) => s.citySlug));
  const cities = CITIES.filter((c) => usedCities.has(c.slug));

  return { stations, caps, capsNow, companies, cities, generatedAt: now.toISOString() };
}

export function companyOf(snapshot: Snapshot, slug: string): Company {
  return snapshot.companies.find((c) => c.slug === slug) ?? INDEPENDENT;
}
