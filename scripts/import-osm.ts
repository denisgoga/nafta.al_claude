/**
 * Imports Albania's fuel stations from OpenStreetMap (Overpass API).
 * Writes data/stations.json and data/companies.json, and upserts them into
 * Supabase when configured. Station data © OpenStreetMap contributors, ODbL.
 *
 *   npx tsx scripts/import-osm.ts
 */
import { readFile, writeFile } from "node:fs/promises";
import { distanceKm, nearestCity } from "../src/lib/cities";
import { companyFromTags, DEFUNCT_BRANDS, KNOWN_COMPANIES, groupSmallBrands, INDEPENDENT, withoutDefunct } from "../src/lib/companies";
import type { Company, Station } from "../src/lib/types";
import { scriptDb, USER_AGENT } from "./env";

const MIRRORS = process.env.OVERPASS_URL
  ? [process.env.OVERPASS_URL]
  : [
      "https://overpass-api.de/api/interpreter",
      "https://overpass.private.coffee/api/interpreter",
      "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    ];
const QUERY = `[out:json][timeout:120];
area["ISO3166-1"="AL"][admin_level=2]->.al;
nwr["amenity"="fuel"](area.al);
out center tags meta;`;

interface OsmElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
  /** Last edit, from `out meta`. */
  timestamp?: string;
}

/** Stations edited before this and missing basic details are treated as stale. */
export const STALE_BEFORE = "2019-01-01";
/** Unnamed stations edited before this are dropped too. */
export const UNNAMED_STALE_BEFORE = "2022-01-01";

const LIFECYCLE_KEYS = ["disused:amenity", "abandoned:amenity", "was:amenity", "demolished:amenity", "razed:amenity"];
const CLOSED_NAME = /\b(mbyllur|closed|ish[- ]?karburant)\b/i;

/**
 * Why an OSM fuel station should be left out, or null to keep it. OpenStreetMap
 * in Albania has many stations that closed years ago; these rules drop the
 * ones that are marked closed or look abandoned (old, unnamed, no details).
 */
export function dropReason(el: OsmElement): string | null {
  const tags = el.tags ?? {};
  if (tags.disused === "yes" || tags.abandoned === "yes" || LIFECYCLE_KEYS.some((k) => tags[k])) return "marked closed";
  if (tags.access === "private" || tags.access === "no") return "private";
  if (["closed", "off"].includes((tags.opening_hours ?? "").trim().toLowerCase())) return "marked closed";
  if (tags.name && CLOSED_NAME.test(tags.name)) return "marked closed";
  // A defunct network's station is gone, unless it was renamed to another brand.
  const defunct = [tags.name, tags.brand, tags.operator].some((t) => t && DEFUNCT_BRANDS.test(t));
  if (defunct && (!tags.name || DEFUNCT_BRANDS.test(tags.name))) return "brand gone";
  const edited = el.timestamp ?? "9999";
  const named = Boolean(tags.name || tags.brand || tags.operator);
  const detailed = Boolean(tags.brand || tags.operator || tags.opening_hours || tags.phone || tags.website || tags["check_date"]);
  if (!named && edited < UNNAMED_STALE_BEFORE) return "stale";
  if (!detailed && edited < STALE_BEFORE) return "stale";
  return null;
}

const DUPLICATE_METERS = 40;

/** Manual fixes that OSM does not have yet: see data/overrides.json. */
export interface Overrides {
  remove: string[];
  add: { id: string; name: string; company: string; lat: number; lon: number; address?: string; hasLpg?: boolean; open24h?: boolean }[];
}

/**
 * Removes stations we know are gone and adds new ones. An added station is
 * skipped once OSM has a station within 60 m, so OSM takes over when mapped.
 */
export function applyOverrides<T extends Station>(stations: T[], overrides: Overrides): Station[] {
  const removed = new Set(overrides.remove);
  const kept: Station[] = stations.filter((s) => !removed.has(s.id));
  for (const a of overrides.add) {
    if (kept.some((s) => distanceKm(s.lat, s.lon, a.lat, a.lon) * 1000 < 60)) continue;
    const company = KNOWN_COMPANIES.find((c) => c.slug === a.company) ?? INDEPENDENT;
    kept.push({
      id: a.id,
      name: a.name,
      companySlug: company.slug,
      citySlug: nearestCity(a.lat, a.lon).slug,
      address: a.address ?? null,
      lat: a.lat,
      lon: a.lon,
      hasLpg: a.hasLpg ?? false,
      open24h: a.open24h ?? false,
      osmId: null,
    });
  }
  return kept;
}

/**
 * Removes duplicates: the same station is often mapped twice, as a point and
 * as an area. Keeps the entry with more details.
 */
export function dedupe(stations: (Station & { detail: number })[]): Station[] {
  const sorted = [...stations].sort((a, b) => b.detail - a.detail);
  const kept: (Station & { detail: number })[] = [];
  for (const s of sorted) {
    const twin = kept.find((k) => distanceKm(k.lat, k.lon, s.lat, s.lon) * 1000 < DUPLICATE_METERS && (k.companySlug === s.companySlug || s.detail <= 2));
    if (twin) {
      twin.hasLpg ||= s.hasLpg;
      twin.open24h ||= s.open24h;
      continue;
    }
    kept.push({ ...s });
  }
  return kept.map((s) => {
    const { detail, ...station } = s;
    void detail;
    return station;
  });
}

export function toStation(el: OsmElement): { station: Station; company: Company } | null {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  const tags = el.tags ?? {};
  if (lat === undefined || lon === undefined) return null;
  if (dropReason(el)) return null;
  const company = companyFromTags(tags);
  const clean = withoutDefunct(tags);
  const name = clean.name?.trim() || clean.brand?.trim() || (company.slug === INDEPENDENT.slug ? "Stacion karburanti" : company.name);
  const address = [tags["addr:street"], tags["addr:housenumber"], tags["addr:city"]].filter(Boolean).join(" ") || null;
  return {
    company,
    station: {
      id: `osm-${el.type}-${el.id}`,
      name,
      companySlug: company.slug,
      citySlug: nearestCity(lat, lon).slug,
      address,
      lat,
      lon,
      hasLpg: tags["fuel:lpg"] === "yes",
      open24h: tags.opening_hours === "24/7",
      osmId: `${el.type}/${el.id}`,
    },
  };
}

/** Overpass servers are often busy, so try each mirror a few times. */
async function fetchElements(): Promise<OsmElement[]> {
  const errors: string[] = [];
  for (let attempt = 0; attempt < 3; attempt++) {
    for (const url of MIRRORS) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": USER_AGENT },
          body: new URLSearchParams({ data: QUERY }),
        });
        if (res.ok) return ((await res.json()) as { elements: OsmElement[] }).elements;
        errors.push(`${url}: ${res.status}`);
      } catch (err) {
        errors.push(`${url}: ${err instanceof Error ? err.message : err}`);
      }
    }
    await new Promise((r) => setTimeout(r, 15_000 * (attempt + 1)));
  }
  throw new Error(`All Overpass mirrors failed:\n${errors.join("\n")}`);
}

async function main() {
  const elements = await fetchElements();

  const raw: (Station & { detail: number })[] = [];
  const companies = new Map<string, Company>([[INDEPENDENT.slug, INDEPENDENT]]);
  const dropped = new Map<string, number>();
  for (const el of elements) {
    const reason = dropReason(el);
    if (reason) {
      dropped.set(reason, (dropped.get(reason) ?? 0) + 1);
      continue;
    }
    const row = toStation(el);
    if (!row) continue;
    raw.push({ ...row.station, detail: Object.keys(el.tags ?? {}).length });
    companies.set(row.company.slug, row.company);
  }
  const unique = dedupe(raw);
  console.log(`OSM: ${elements.length} entries, dropped ${JSON.stringify(Object.fromEntries(dropped))}, ${raw.length - unique.length} duplicates`);
  const curated = applyOverrides(unique, JSON.parse(await readFile("data/overrides.json", "utf8")) as Overrides);
  for (const c of KNOWN_COMPANIES) if (curated.some((s) => s.companySlug === c.slug)) companies.set(c.slug, { slug: c.slug, name: c.name, color: c.color });
  const stations = groupSmallBrands(curated).sort((a, b) => a.id.localeCompare(b.id));
  const used = new Set(stations.map((s) => s.companySlug));
  const companyList = [...companies.values()].filter((c) => used.has(c.slug)).sort((a, b) => a.slug.localeCompare(b.slug));
  if (stations.length < 100) throw new Error(`Only ${stations.length} stations found, refusing to overwrite`);

  await writeFile("data/stations.json", JSON.stringify(stations, null, 1) + "\n");
  await writeFile("data/companies.json", JSON.stringify(companyList, null, 1) + "\n");
  console.log(`Wrote ${stations.length} stations from ${companyList.length} companies`);

  const db = scriptDb();
  if (!db) return;
  const up = await db.from("companies").upsert(companyList.map(({ slug, name, color }) => ({ slug, name, color })));
  if (up.error) throw new Error(up.error.message);
  const now = new Date().toISOString();
  for (let i = 0; i < stations.length; i += 500) {
    const chunk = stations.slice(i, i + 500).map((s) => ({
      id: s.id,
      name: s.name,
      company_slug: s.companySlug,
      city_slug: s.citySlug,
      address: s.address,
      lat: s.lat,
      lon: s.lon,
      has_lpg: s.hasLpg,
      open_24h: s.open24h,
      osm_id: s.osmId,
      active: true,
      updated_at: now,
    }));
    const { error } = await db.from("stations").upsert(chunk);
    if (error) throw new Error(error.message);
  }
  // Stations that disappeared from OSM are hidden, not deleted, so their history stays.
  const gone = await db.from("stations").update({ active: false }).like("id", "osm-%").lt("updated_at", now);
  if (gone.error) throw new Error(gone.error.message);
  console.log("Synced to Supabase");
}

if (process.argv[1]?.endsWith("import-osm.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
