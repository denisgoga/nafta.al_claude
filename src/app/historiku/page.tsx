import type { Metadata } from "next";
import { CapChart } from "@/components/CapChart";
import { Card, Container, PageHeader } from "@/components/ui";
import { getSnapshot } from "@/lib/data/snapshot";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = {
  title: "Historiku i çmimeve tavan",
  description: "Si kanë ndryshuar çmimet maksimale të naftës, benzinës dhe gazit të vendosura nga Bordi i Transparencës.",
};

export default async function HistoryPage() {
  const { caps, generatedAt } = await getSnapshot();
  const latest = [...caps].reverse();
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Historiku" }]}
        title="Historiku i çmimeve tavan"
        subtitle="Çmimet maksimale me pakicë të vendosura nga Bordi i Transparencës. Çdo çmim vlen deri në vendimin tjetër."
      />
      <Container className="mt-8 space-y-6">
        <Card className="p-5 sm:p-6">
          <CapChart caps={caps} now={generatedAt} />
        </Card>
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Në fuqi nga</th>
                <th className="px-5 py-3 text-right font-semibold">Naftë</th>
                <th className="px-5 py-3 text-right font-semibold">Benzinë</th>
                <th className="px-5 py-3 text-right font-semibold">Gaz</th>
                <th className="px-5 py-3 font-semibold">Burimi</th>
              </tr>
            </thead>
            <tbody className="tabular divide-y divide-line">
              {latest.map((c, i) => (
                <tr key={c.effectiveAt} className={i === 0 ? "bg-brand-soft/50" : ""}>
                  <td className="whitespace-nowrap px-5 py-3 font-medium">
                    {formatDateTime(c.effectiveAt)}
                    {i === 0 && <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">në fuqi</span>}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold">{c.diesel ?? "–"}</td>
                  <td className="px-5 py-3 text-right font-semibold">{c.petrol ?? "–"}</td>
                  <td className="px-5 py-3 text-right font-semibold">{c.lpg ?? "–"}</td>
                  <td className="px-5 py-3">
                    {c.sourceUrl ? (
                      <a className="text-brand hover:underline" href={c.sourceUrl}>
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
        </Card>
      </Container>
    </>
  );
}
