import Link from "next/link";
import { FuelCard } from "@/components/FuelCard";
import { StationList } from "@/components/StationList";
import { getSnapshot } from "@/lib/data/snapshot";
import { formatDate } from "@/lib/format";
import { FUEL_PATH } from "@/lib/fuels";
import { cheapestFirst } from "@/lib/pricing";
import { FUELS } from "@/lib/types";

export default async function Home() {
  const snapshot = await getSnapshot();
  const { stations, cities, companies } = snapshot;
  const tirana = cheapestFirst(stations.filter((s) => s.citySlug === "tirane"), "diesel");
  const tiranaHasReports = tirana.some((s) => s.prices.diesel?.source !== "cap");
  const cityCounts = cities
    .map((c) => ({ ...c, count: stations.filter((s) => s.citySlug === c.slug).length }))
    .sort((a, b) => b.count - a.count);
  const companyCounts = companies
    .map((c) => ({ ...c, count: stations.filter((s) => s.companySlug === c.slug).length }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-10">
      <section>
        <p className="text-sm font-medium text-brand">{formatDate(snapshot.generatedAt)}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Çmimi i karburantit sot në Shqipëri</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Çmimet në {stations.length.toLocaleString("sq-AL")} stacione në {cities.length} qytete. Gjej më të lirin pranë teje dhe
          raporto çmimin kur furnizohesh.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Çmimet sot">
        {FUELS.map((fuel) => (
          <FuelCard key={fuel} fuel={fuel} snapshot={snapshot} />
        ))}
      </section>

      {tirana.length > 0 && (
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-xl font-semibold">{tiranaHasReports ? "Nafta më e lirë në Tiranë" : "Stacionet në Tiranë"}</h2>
            <Link href="/qytetet/tirane" className="text-sm text-brand hover:underline">
              Të gjitha
            </Link>
          </div>
          {!tiranaHasReports && (
            <p className="mb-3 text-sm text-muted">Ende pa çmime të raportuara këtu, prandaj shfaqet tavani. Raporto çmimin kur furnizohesh!</p>
          )}
          <StationList stations={tirana} fuel="diesel" snapshot={snapshot} limit={5} />
        </section>
      )}

      <section>
        <h2 className="mb-3 text-xl font-semibold">Stacionet sipas qytetit</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {cityCounts.map((c) => (
            <li key={c.slug}>
              <Link href={`/qytetet/${c.slug}`} className="flex justify-between rounded-lg border border-line bg-white px-3 py-2 hover:border-brand">
                <span>{c.name}</span>
                <span className="tabular text-muted">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Kompanitë</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {companyCounts.slice(0, 12).map((c) => (
            <li key={c.slug}>
              <Link href={`/kompanite/${c.slug}`} className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 hover:border-brand">
                <span className="h-3 w-3 rounded-full" style={{ background: c.color }} aria-hidden="true" />
                <span className="flex-1 truncate">{c.name}</span>
                <span className="tabular text-muted">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/kompanite" className="mt-2 inline-block text-sm text-brand hover:underline">
          Të gjitha kompanitë
        </Link>
      </section>

      <section className="rounded-xl bg-brand-soft p-5">
        <h2 className="text-lg font-semibold">Si funksionon?</h2>
        <p className="mt-1 text-sm">
          Bordi i Transparencës vendos çmimin maksimal (tavanin). Stacionet mund të shesin më lirë. Kur një kompani ose një shofer
          na jep çmimin real, e shfaqim atë; përndryshe shfaqim tavanin. <Link className="underline" href="/rreth">Mëso më shumë</Link>{" "}
          ose shiko <Link className="underline" href={`/${FUEL_PATH.diesel}`}>listën e plotë</Link>.
        </p>
      </section>
    </div>
  );
}
