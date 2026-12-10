import type { Metadata } from "next";
import Link from "next/link";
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
  const { cities } = await getSnapshot();
  return (
    <FuelListPage title={`${FUEL_LABEL[fuel]}: më e lira sot`} fuel={fuel} filter={() => true} basePath={null} limit={50}>
      <nav aria-label="Qytetet" className="flex flex-wrap gap-2 text-sm">
        {cities.map((c) => (
          <Link
            key={c.slug}
            href={`/qytetet/${c.slug}${fuelSegment(fuel)}`}
            className="rounded-full border border-line bg-white px-3 py-1 hover:border-brand"
          >
            {c.name}
          </Link>
        ))}
      </nav>
    </FuelListPage>
  );
}
