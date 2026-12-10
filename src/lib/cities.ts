import type { City } from "./types";

/** Albanian towns used to group stations. Each station joins the nearest one. */
export const CITIES: City[] = [
  { slug: "tirane", name: "Tiranë", lat: 41.3275, lon: 19.8187 },
  { slug: "durres", name: "Durrës", lat: 41.3231, lon: 19.4414 },
  { slug: "vlore", name: "Vlorë", lat: 40.4667, lon: 19.4897 },
  { slug: "shkoder", name: "Shkodër", lat: 42.0683, lon: 19.5126 },
  { slug: "elbasan", name: "Elbasan", lat: 41.1125, lon: 20.0822 },
  { slug: "korce", name: "Korçë", lat: 40.6186, lon: 20.7808 },
  { slug: "fier", name: "Fier", lat: 40.7239, lon: 19.5561 },
  { slug: "berat", name: "Berat", lat: 40.7058, lon: 19.9522 },
  { slug: "lushnje", name: "Lushnjë", lat: 40.9419, lon: 19.705 },
  { slug: "kavaje", name: "Kavajë", lat: 41.1856, lon: 19.5569 },
  { slug: "pogradec", name: "Pogradec", lat: 40.9025, lon: 20.6525 },
  { slug: "gjirokaster", name: "Gjirokastër", lat: 40.0758, lon: 20.1389 },
  { slug: "sarande", name: "Sarandë", lat: 39.8756, lon: 20.0053 },
  { slug: "lezhe", name: "Lezhë", lat: 41.7836, lon: 19.6436 },
  { slug: "kukes", name: "Kukës", lat: 42.0769, lon: 20.4219 },
  { slug: "lac", name: "Laç", lat: 41.6353, lon: 19.7131 },
  { slug: "kruje", name: "Krujë", lat: 41.5092, lon: 19.7928 },
  { slug: "fushe-kruje", name: "Fushë-Krujë", lat: 41.4783, lon: 19.7178 },
  { slug: "kamez", name: "Kamëz", lat: 41.3817, lon: 19.7603 },
  { slug: "vore", name: "Vorë", lat: 41.3906, lon: 19.6553 },
  { slug: "shijak", name: "Shijak", lat: 41.3456, lon: 19.5672 },
  { slug: "peshkopi", name: "Peshkopi", lat: 41.685, lon: 20.4289 },
  { slug: "burrel", name: "Burrel", lat: 41.6103, lon: 20.0089 },
  { slug: "bulqize", name: "Bulqizë", lat: 41.4917, lon: 20.2219 },
  { slug: "rreshen", name: "Rrëshen", lat: 41.7675, lon: 19.8756 },
  { slug: "puke", name: "Pukë", lat: 42.0447, lon: 19.8983 },
  { slug: "bajram-curri", name: "Bajram Curri", lat: 42.3572, lon: 20.0761 },
  { slug: "koplik", name: "Koplik", lat: 42.2136, lon: 19.4364 },
  { slug: "patos", name: "Patos", lat: 40.6833, lon: 19.6194 },
  { slug: "ballsh", name: "Ballsh", lat: 40.5989, lon: 19.735 },
  { slug: "kucove", name: "Kuçovë", lat: 40.8039, lon: 19.9144 },
  { slug: "gramsh", name: "Gramsh", lat: 40.8697, lon: 20.1844 },
  { slug: "librazhd", name: "Librazhd", lat: 41.1797, lon: 20.3156 },
  { slug: "cerrik", name: "Cërrik", lat: 41.0317, lon: 19.9783 },
  { slug: "peqin", name: "Peqin", lat: 41.0461, lon: 19.7514 },
  { slug: "rrogozhine", name: "Rrogozhinë", lat: 41.0761, lon: 19.665 },
  { slug: "divjake", name: "Divjakë", lat: 40.9967, lon: 19.5292 },
  { slug: "tepelene", name: "Tepelenë", lat: 40.2958, lon: 20.0192 },
  { slug: "memaliaj", name: "Memaliaj", lat: 40.3511, lon: 19.98 },
  { slug: "permet", name: "Përmet", lat: 40.2336, lon: 20.3517 },
  { slug: "delvine", name: "Delvinë", lat: 39.9494, lon: 20.0978 },
  { slug: "himare", name: "Himarë", lat: 40.1017, lon: 19.7447 },
  { slug: "konispol", name: "Konispol", lat: 39.6589, lon: 20.1814 },
  { slug: "selenice", name: "Selenicë", lat: 40.5306, lon: 19.6358 },
  { slug: "erseke", name: "Ersekë", lat: 40.3378, lon: 20.6789 },
  { slug: "bilisht", name: "Bilisht", lat: 40.6275, lon: 20.99 },
  { slug: "maliq", name: "Maliq", lat: 40.7058, lon: 20.6997 },
  { slug: "krume", name: "Krumë", lat: 42.1964, lon: 20.4144 },
  { slug: "mamurras", name: "Mamurras", lat: 41.5775, lon: 19.6922 },
];

export const CITY_BY_SLUG = new Map(CITIES.map((c) => [c.slug, c]));

/** Distance in km between two points (haversine). */
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLon = (bLon - aLon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function nearestCity(lat: number, lon: number): City {
  let best = CITIES[0];
  let bestKm = Infinity;
  for (const c of CITIES) {
    const km = distanceKm(lat, lon, c.lat, c.lon);
    if (km < bestKm) {
      best = c;
      bestKm = km;
    }
  }
  return best;
}
