import { slugify } from "./format";
import type { Company } from "./types";

export const INDEPENDENT: Company = { slug: "te-pavarura", name: "Stacione të pavarura", color: "#64748b" };

/**
 * Known networks. `match` is tested against the OSM brand, operator and name.
 * Add a network here when it shows up in the data under several spellings.
 */
export const KNOWN_COMPANIES: (Company & { match: RegExp })[] = [
  { slug: "kastrati", name: "Kastrati", color: "#d97706", match: /kastrati/i },
  { slug: "shell", name: "Shell", color: "#eab308", match: /\bshell\b/i },
  { slug: "gulf", name: "Gulf", color: "#ea580c", match: /\bgulf\b/i },
  { slug: "ecoil", name: "Ecoil", color: "#16a34a", match: /eco\s*-?oil|ecoil/i },
  { slug: "euronda", name: "Euronda", color: "#2563eb", match: /euronda/i },
  { slug: "alpet", name: "Alpet", color: "#0891b2", match: /\balpet\b/i },
  { slug: "gega-oil", name: "Gega Oil", color: "#be123c", match: /gega/i },
  { slug: "eida", name: "Eida", color: "#0d9488", match: /\beida\b/i },
  { slug: "veliaj-petrol", name: "Veliaj Petrol", color: "#9333ea", match: /veliaj/i },
  { slug: "elda", name: "Elda", color: "#c2410c", match: /\belda\b/i },
  { slug: "bolv-oil", name: "Bolv Oil", color: "#1d4ed8", match: /\bbolv\b/i },
  { slug: "braka-oil", name: "Braka Oil", color: "#4d7c0f", match: /\bbraka\b/i },
  { slug: "ip", name: "IP", color: "#facc15", match: /^ip\b|\bip\s+(petrol|italiana)/i },
  { slug: "q8", name: "Q8", color: "#0369a1", match: /\bq8\b/i },
  { slug: "esp-oil", name: "ESP Oil", color: "#dc2626", match: /\besp\b/i },
  { slug: "euro-petrol", name: "Euro Petrol", color: "#0f766e", match: /euro\s*-?petrol/i },
];

/**
 * Networks that no longer operate. OSM still tags some stations with them:
 * a station named only after such a brand is gone, and one renamed to
 * another brand keeps that new name.
 */
export const DEFUNCT_BRANDS = /\bta[cç]i\b/i;

/** Drops tags that only name a defunct brand. */
export function withoutDefunct<T extends { brand?: string; operator?: string; name?: string }>(tags: T): T {
  const out = { ...tags };
  for (const k of ["brand", "operator", "name"] as const) if (out[k] && DEFUNCT_BRANDS.test(out[k]!)) delete out[k];
  return out;
}

/** Brands with fewer stations than this are listed as independent. */
export const MIN_NETWORK_SIZE = 3;

/** Picks the company for a station from its OSM tags. */
export function companyFromTags(raw: { brand?: string; operator?: string; name?: string }): Company {
  const tags = withoutDefunct(raw);
  const text = [tags.brand, tags.operator, tags.name].filter(Boolean).join(" ");
  const known = KNOWN_COMPANIES.find((c) => c.match.test(text));
  if (known) return { slug: known.slug, name: known.name, color: known.color };
  if (tags.brand) return { slug: slugify(tags.brand), name: tags.brand.trim(), color: "#475569" };
  return INDEPENDENT;
}

/** Moves stations of tiny brands to "independent", so the company list stays useful. */
export function groupSmallBrands<T extends { companySlug: string }>(stations: T[]): T[] {
  const counts = new Map<string, number>();
  for (const s of stations) counts.set(s.companySlug, (counts.get(s.companySlug) ?? 0) + 1);
  const known = new Set(KNOWN_COMPANIES.map((c) => c.slug));
  return stations.map((s) =>
    known.has(s.companySlug) || (counts.get(s.companySlug) ?? 0) >= MIN_NETWORK_SIZE ? s : { ...s, companySlug: INDEPENDENT.slug },
  );
}
