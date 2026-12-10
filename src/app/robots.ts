import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/panel", "/api/revalidate"] },
    sitemap: `${process.env.SITE_URL ?? "https://nafta.al"}/sitemap.xml`,
  };
}
