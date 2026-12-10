import type { MetadataRoute } from "next";
import { getSnapshot } from "@/lib/data/snapshot";
import { FUEL_PATH } from "@/lib/fuels";
import { FUELS } from "@/lib/types";

const SITE = process.env.SITE_URL ?? "https://nafta.al";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { stations, cities, companies } = await getSnapshot();
  const paths = [
    "",
    ...FUELS.map((f) => `/${FUEL_PATH[f]}`),
    "/harta",
    "/qytetet",
    "/kompanite",
    "/historiku",
    "/rreth",
    ...cities.map((c) => `/qytetet/${c.slug}`),
    ...companies.map((c) => `/kompanite/${c.slug}`),
    ...stations.map((s) => `/stacioni/${s.id}`),
  ];
  return paths.map((p) => ({ url: `${SITE}${p}` }));
}
