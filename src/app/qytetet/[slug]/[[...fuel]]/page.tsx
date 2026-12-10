import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FuelListPage } from "@/components/FuelListPage";
import { CITIES, CITY_BY_SLUG } from "@/lib/cities";
import { FUEL_LABEL } from "@/lib/fuels";
import { fuelFromSegment, fuelSegments } from "@/lib/params";

export function generateStaticParams() {
  return CITIES.flatMap((c) => fuelSegments().map((f) => ({ slug: c.slug, ...f })));
}

export async function generateMetadata({ params }: PageProps<"/qytetet/[slug]/[[...fuel]]">): Promise<Metadata> {
  const { slug, fuel } = await params;
  const city = CITY_BY_SLUG.get(slug);
  const f = fuelFromSegment(fuel);
  if (!city || !f) return {};
  return {
    title: `${FUEL_LABEL[f]} në ${city.name} sot`,
    description: `Çmimi i ${FUEL_LABEL[f].toLowerCase()}s sot në stacionet e ${city.name}, nga më i liri.`,
  };
}

export default async function CityPage({ params }: PageProps<"/qytetet/[slug]/[[...fuel]]">) {
  const { slug, fuel } = await params;
  const city = CITY_BY_SLUG.get(slug);
  const f = fuelFromSegment(fuel);
  if (!city || !f) notFound();
  return (
    <FuelListPage
      crumbs={[{ href: "/qytetet", label: "Qytetet" }, { label: city.name }]}
      title={`Karburanti në ${city.name}`}
      subtitle={`Stacionet në ${city.name} dhe përreth, nga më i liri te më i shtrenjti.`}
      fuel={f}
      filter={(s) => s.citySlug === city.slug}
      basePath={`/qytetet/${city.slug}`}
    />
  );
}
