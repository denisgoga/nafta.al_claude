/**
 * Imports Albania's fuel stations from OpenStreetMap (Overpass API).
 * Writes data/stations.json and data/companies.json, and upserts them into
 * Supabase when configured. Station data © OpenStreetMap contributors, ODbL.
 *
 *   npx tsx scripts/import-osm.ts
 */
import { writeFile } from "node:fs/promises";
import { nearestCity } from "../src/lib/cities";
import { companyFromTags, groupSmallBrands, INDEPENDENT } from "../src/lib/companies";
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
out center tags;`;

interface OsmElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export function toStation(el: OsmElement): { station: Station; company: Company } | null {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  const tags = el.tags ?? {};
  if (lat === undefined || lon === undefined) return null;
  if (tags.disused === "yes" || tags["disused:amenity"] || tags.access === "private") return null;
  const company = companyFromTags(tags);
  const name = tags.name?.trim() || tags.brand?.trim() || (company.slug === INDEPENDENT.slug ? "Stacion karburanti" : company.name);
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

  const raw: Station[] = [];
  const companies = new Map<string, Company>([[INDEPENDENT.slug, INDEPENDENT]]);
  for (const el of elements) {
    const row = toStation(el);
    if (!row) continue;
    raw.push(row.station);
    companies.set(row.company.slug, row.company);
  }
  const stations = groupSmallBrands(raw).sort((a, b) => a.id.localeCompare(b.id));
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
