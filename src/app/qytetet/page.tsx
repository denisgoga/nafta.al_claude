import type { Metadata } from "next";
import { ChevronRight, MapPin } from "lucide-react";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";
import { getSnapshot } from "@/lib/data/snapshot";
import { formatLek } from "@/lib/format";
import { cheapestFirst } from "@/lib/pricing";

export const metadata: Metadata = { title: "Qytetet", description: "Çmimet e karburantit sipas qytetit në Shqipëri." };

export default async function CitiesPage() {
  const snapshot = await getSnapshot();
  const rows = snapshot.cities
    .map((c) => {
      const here = snapshot.stations.filter((s) => s.citySlug === c.slug);
      return { ...c, count: here.length, cheapest: cheapestFirst(here, "diesel")[0]?.prices.diesel?.price };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "sq"));
  return (
    <>
      <PageHeader crumbs={[{ label: "Qytetet" }]} title="Çmimet sipas qytetit" subtitle="Zgjidh qytetin për të parë stacionet dhe naftën më të lirë sot." />
      <Container className="mt-8">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/qytetet/${c.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[var(--shadow-lift)]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
                  <MapPin className="h-5 w-5" />
                </span>
                <span className="flex-1">
                  <span className="block font-display font-bold">{c.name}</span>
                  <span className="tabular text-sm text-muted">
                    {c.count} stacione{c.cheapest ? ` · naftë nga ${formatLek(c.cheapest)}` : ""}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
