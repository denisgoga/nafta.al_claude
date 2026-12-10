import type { Metadata } from "next";
import Link from "next/link";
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
    <div className="space-y-5">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Qytetet</h1>
      <table className="w-full overflow-hidden rounded-xl border border-line bg-white text-sm">
        <thead className="bg-paper text-left text-muted">
          <tr>
            <th className="px-4 py-2 font-medium">Qyteti</th>
            <th className="px-4 py-2 text-right font-medium">Stacione</th>
            <th className="px-4 py-2 text-right font-medium">Nafta më e lirë</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((c) => (
            <tr key={c.slug}>
              <td className="px-4 py-2">
                <Link className="text-brand hover:underline" href={`/qytetet/${c.slug}`}>
                  {c.name}
                </Link>
              </td>
              <td className="tabular px-4 py-2 text-right">{c.count}</td>
              <td className="tabular px-4 py-2 text-right">{c.cheapest ? formatLek(c.cheapest) : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
