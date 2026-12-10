import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Price } from "@/components/Price";
import { ReportForm } from "@/components/ReportForm";
import { CITY_BY_SLUG } from "@/lib/cities";
import { companyOf, getSnapshot } from "@/lib/data/snapshot";
import { FUEL_LABEL } from "@/lib/fuels";
import { FUELS } from "@/lib/types";

export async function generateStaticParams() {
  const { stations } = await getSnapshot();
  return stations.length > 0 ? stations.slice(0, 20).map((s) => ({ id: s.id })) : [{ id: "placeholder" }];
}

async function load(id: string) {
  const snapshot = await getSnapshot();
  const station = snapshot.stations.find((s) => s.id === id);
  return station ? { snapshot, station } : null;
}

export async function generateMetadata({ params }: PageProps<"/stacioni/[id]">): Promise<Metadata> {
  const found = await load((await params).id);
  if (!found) return {};
  const city = CITY_BY_SLUG.get(found.station.citySlug)?.name ?? "";
  return {
    title: `${found.station.name}, ${city}: çmimi i naftës sot`,
    description: `Çmimet e naftës, benzinës dhe gazit sot te ${found.station.name} në ${city}.`,
  };
}

export default async function StationPage({ params }: PageProps<"/stacioni/[id]">) {
  const found = await load((await params).id);
  if (!found) notFound();
  const { snapshot, station } = found;
  const company = companyOf(snapshot, station.companySlug);
  const city = CITY_BY_SLUG.get(station.citySlug);
  const fuels = FUELS.filter((f) => f !== "lpg" || station.hasLpg || station.prices.lpg);
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lon}`;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted">
          <Link className="hover:underline" href={`/kompanite/${company.slug}`}>
            {company.name}
          </Link>
          {city && (
            <>
              {" · "}
              <Link className="hover:underline" href={`/qytetet/${city.slug}`}>
                {city.name}
              </Link>
            </>
          )}
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{station.name}</h1>
        {station.address && <p className="text-muted">{station.address}</p>}
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <a href={directions} className="rounded-md bg-brand px-3 py-1.5 font-medium text-white hover:bg-brand-dark">
            Udhëzime
          </a>
          <Link href={`/harta#${station.lat},${station.lon},15`} className="rounded-md border border-line bg-white px-3 py-1.5 hover:border-brand">
            Shiko në hartë
          </Link>
          {station.open24h && <span className="rounded-md bg-brand-soft px-3 py-1.5 text-brand-dark">Hapur 24/7</span>}
          {station.hasLpg && <span className="rounded-md bg-brand-soft px-3 py-1.5 text-brand-dark">Ka gaz</span>}
        </div>
      </div>

      <ul className="divide-y divide-line rounded-xl border border-line bg-white">
        {fuels.map((fuel) => (
          <li key={fuel} className="flex items-center justify-between px-5 py-4">
            <span className="font-medium">{FUEL_LABEL[fuel]}</span>
            {station.prices[fuel] ? (
              <Price price={station.prices[fuel]} cap={snapshot.capsNow[fuel]} now={snapshot.generatedAt} />
            ) : (
              <span className="text-muted">pa çmim</span>
            )}
          </li>
        ))}
      </ul>

      <ReportForm stationId={station.id} fuels={fuels} />

      {station.osmId && (
        <p className="text-xs text-muted">
          Gabim në emër apo vendndodhje?{" "}
          <a className="underline" href={`https://www.openstreetmap.org/${station.osmId}`}>
            Ndrysho në OpenStreetMap
          </a>
          .
        </p>
      )}
    </div>
  );
}
