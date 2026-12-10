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
  { slug: "taci-oil", name: "Taçi Oil", color: "#7c3aed", match: /ta[cç]i\s*oil/i },
  { slug: "alpet", name: "Alpet", color: "#0891b2", match: /\balpet\b/i },
  { slug: "petrol-ab", name: "AB Petrol", color: "#be123c", match: /\bab\s*petrol\b/i },
];

/** Picks the company for a station from its OSM tags. */
export function companyFromTags(tags: { brand?: string; operator?: string; name?: string }): Company {
  const text = [tags.brand, tags.operator, tags.name].filter(Boolean).join(" ");
  const known = KNOWN_COMPANIES.find((c) => c.match.test(text));
  if (known) return { slug: known.slug, name: known.name, color: known.color };
  if (tags.brand) return { slug: slugify(tags.brand), name: tags.brand.trim(), color: "#475569" };
  return INDEPENDENT;
}
