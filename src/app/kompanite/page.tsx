import type { Metadata } from "next";
import Link from "next/link";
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
    <div className="space-y-5">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Kompanitë</h1>
      <p className="text-muted">
        Je pronar stacioni? <Link className="text-brand underline" href="/panel">Vendos çmimet e tua falas</Link> dhe dil i pari te shoferët.
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {rows.map((c) => (
          <li key={c.slug}>
            <Link href={`/kompanite/${c.slug}`} className="flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-3 hover:border-brand">
              <span className="h-3 w-3 rounded-full" style={{ background: c.color }} aria-hidden="true" />
              <span className="flex-1 font-medium">{c.name}</span>
              <span className="tabular text-sm text-muted">
                {c.count} stacione{c.reporting > 0 && ` · ${c.reporting} me çmime live`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
