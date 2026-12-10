import type { Metadata } from "next";
import { CapChart } from "@/components/CapChart";
import { getSnapshot } from "@/lib/data/snapshot";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = {
  title: "Historiku i çmimeve tavan",
  description: "Si kanë ndryshuar çmimet maksimale të naftës, benzinës dhe gazit të vendosura nga Bordi i Transparencës.",
};

export default async function HistoryPage() {
  const { caps, generatedAt } = await getSnapshot();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Historiku i çmimeve tavan</h1>
        <p className="mt-1 text-muted">Çmimet maksimale me pakicë të vendosura nga Bordi i Transparencës. Çdo çmim vlen deri në vendimin tjetër.</p>
      </div>
      <div className="rounded-xl border border-line bg-white p-4">
        <CapChart caps={caps} now={generatedAt} />
      </div>
      <table className="w-full overflow-hidden rounded-xl border border-line bg-white text-sm">
        <thead className="bg-paper text-left text-muted">
          <tr>
            <th className="px-4 py-2 font-medium">Në fuqi nga</th>
            <th className="px-4 py-2 text-right font-medium">Naftë</th>
            <th className="px-4 py-2 text-right font-medium">Benzinë</th>
            <th className="px-4 py-2 text-right font-medium">Gaz</th>
            <th className="px-4 py-2 font-medium">Burimi</th>
          </tr>
        </thead>
        <tbody className="tabular divide-y divide-line">
          {caps.map((c) => (
            <tr key={c.effectiveAt}>
              <td className="px-4 py-2">{formatDateTime(c.effectiveAt)}</td>
              <td className="px-4 py-2 text-right">{c.diesel ?? "–"}</td>
              <td className="px-4 py-2 text-right">{c.petrol ?? "–"}</td>
              <td className="px-4 py-2 text-right">{c.lpg ?? "–"}</td>
              <td className="px-4 py-2">
                {c.sourceUrl ? (
                  <a className="text-brand underline" href={c.sourceUrl}>
                    {new URL(c.sourceUrl).hostname.replace(/^www\./, "")}
                  </a>
                ) : (
                  "–"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
