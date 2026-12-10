import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FuelListPage } from "@/components/FuelListPage";
import { getSnapshot } from "@/lib/data/snapshot";
import { FUEL_LABEL, FUEL_PATH, fuelFromPath } from "@/lib/fuels";
import { fuelSegment } from "@/lib/params";
import { FUELS } from "@/lib/types";

export function generateStaticParams() {
  return FUELS.map((f) => ({ fuel: FUEL_PATH[f] }));
}

export async function generateMetadata({ params }: PageProps<"/[fuel]">): Promise<Metadata> {
  const fuel = fuelFromPath((await params).fuel);
  if (!fuel) return {};
  return {
    title: `Çmimi i ${FUEL_LABEL[fuel].toLowerCase()}s sot`,
    description: `${FUEL_LABEL[fuel]}: stacionet më të lira në Shqipëri sot, nga më e lira te më e shtrenjta.`,
  };
}

export default async function FuelPage({ params }: PageProps<"/[fuel]">) {
  const fuel = fuelFromPath((await params).fuel);
  if (!fuel) notFound();
  const { cities, stations } = await getSnapshot();
  const chips = cities
    .map((c) => ({ c, n: stations.filter((s) => s.citySlug === c.slug).length }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 20)
    .map(({ c }) => ({ href: `/qytetet/${c.slug}${fuelSegment(fuel)}`, label: c.name }));
  return (
    <FuelListPage
      crumbs={[{ label: FUEL_LABEL[fuel] }]}
      title={`${FUEL_LABEL[fuel]}: çmimi sot`}
      subtitle="Stacionet në të gjithë Shqipërinë, nga më i liri te më i shtrenjti."
      fuel={fuel}
      filter={() => true}
      basePath={null}
      limit={50}
      chips={chips}
    />
  );
}
