import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FuelListPage } from "@/components/FuelListPage";
import { getSnapshot } from "@/lib/data/snapshot";
import { FUEL_LABEL } from "@/lib/fuels";
import { fuelFromSegment, fuelSegments } from "@/lib/params";

export async function generateStaticParams() {
  const { companies } = await getSnapshot();
  const slugs = companies.length > 0 ? companies.map((c) => c.slug) : ["te-pavarura"];
  return slugs.flatMap((slug) => fuelSegments().map((f) => ({ slug, ...f })));
}

export async function generateMetadata({ params }: PageProps<"/kompanite/[slug]/[[...fuel]]">): Promise<Metadata> {
  const { slug, fuel } = await params;
  const { companies } = await getSnapshot();
  const company = companies.find((c) => c.slug === slug);
  const f = fuelFromSegment(fuel);
  if (!company || !f) return {};
  return { title: `${company.name}: çmimi i ${FUEL_LABEL[f].toLowerCase()}s sot` };
}

export default async function CompanyPage({ params }: PageProps<"/kompanite/[slug]/[[...fuel]]">) {
  const { slug, fuel } = await params;
  const { companies } = await getSnapshot();
  const company = companies.find((c) => c.slug === slug);
  const f = fuelFromSegment(fuel);
  if (!company || !f) notFound();
  return (
    <FuelListPage
      crumbs={[{ href: "/kompanite", label: "Kompanitë" }, { label: company.name }]}
      title={company.name}
      subtitle={`Të gjitha stacionet ${company.name} në Shqipëri, nga më i liri.`}
      fuel={f}
      filter={(s) => s.companySlug === company.slug}
      basePath={`/kompanite/${company.slug}`}
    />
  );
}
