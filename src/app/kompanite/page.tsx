import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Container, Monogram, PageHeader } from "@/components/ui";
import { getSnapshot } from "@/lib/data/snapshot";

export const metadata: Metadata = { title: "Kompanitë", description: "Kompanitë e karburantit në Shqipëri dhe stacionet e tyre." };

export default async function CompaniesPage() {
  const snapshot = await getSnapshot();
  const rows = snapshot.companies
    .map((c) => {
      const own = snapshot.stations.filter((s) => s.companySlug === c.slug);
      return { ...c, count: own.length, reporting: own.filter((s) => s.prices.diesel?.source === "company").length };
    })
    .sort((a, b) => b.count - a.count);
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Kompanitë" }]}
        title="Kompanitë e karburantit"
        subtitle={
          <>
            Je pronar stacioni?{" "}
            <Link className="font-semibold text-brand hover:underline" href="/panel">
              Vendos çmimet e tua falas
            </Link>{" "}
            dhe dil i pari te shoferët.
          </>
        }
      />
      <Container className="mt-8">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/kompanite/${c.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[var(--shadow-lift)]"
              >
                <Monogram company={c} />
                <span className="flex-1">
                  <span className="block font-display font-bold">{c.name}</span>
                  <span className="tabular text-sm text-muted">
                    {c.count} stacione{c.reporting > 0 && ` · ${c.reporting} me çmime live`}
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
