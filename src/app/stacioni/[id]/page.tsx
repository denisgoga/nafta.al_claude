import { Clock, Flame, MapPin, Navigation, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FUEL_ICON } from "@/components/FuelTabs";
import { MiniMap } from "@/components/MiniMap";
import { ClosedForm, ReportForm } from "@/components/ReportForm";
import { Card, Container, Monogram, SourcePill } from "@/components/ui";
import { CITY_BY_SLUG } from "@/lib/cities";
import { companyOf, getSnapshot } from "@/lib/data/snapshot";
import { formatDate } from "@/lib/format";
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
  const fuels = FUELS.filter((f) => f !== "lpg" || station.hasLpg || station.prices.lpg?.source !== "cap");
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lon}`;

  return (
    <>
      <section className="border-b border-line bg-white">
        <Container className="py-8 sm:py-10">
          <nav aria-label="Rruga" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-muted">
            <Link href="/" className="hover:text-ink">
              Kryefaqja
            </Link>
            /
            {city && (
              <>
                <Link href={`/qytetet/${city.slug}`} className="hover:text-ink">
                  {city.name}
                </Link>
                /
              </>
            )}
            <span className="text-ink">{station.name}</span>
          </nav>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Monogram company={company} size="lg" />
              <div>
                <h1 className="text-3xl font-extrabold">{station.name}</h1>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
                  <Link href={`/kompanite/${company.slug}`} className="font-medium hover:text-ink">
                    {company.name}
                  </Link>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {station.address ?? city?.name}
                  </span>
                  {station.open24h && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-4 w-4" /> 24/7
                    </span>
                  )}
                  {station.hasLpg && (
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-4 w-4" /> Gaz
                    </span>
                  )}
                </p>
              </div>
            </div>
            <a
              href={directions}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-semibold text-white shadow-sm transition hover:bg-brand-dark"
            >
              <Navigation className="h-4 w-4" />
              Udhëzime
            </a>
          </div>
        </Container>
      </section>

      <Container className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {fuels.map((fuel) => {
              const p = station.prices[fuel];
              const Icon = FUEL_ICON[fuel];
              return (
                <Card key={fuel} className="p-5">
                  <p className="flex items-center gap-2 text-sm font-semibold text-muted">
                    <Icon className="h-4 w-4 text-brand" />
                    {FUEL_LABEL[fuel]}
                  </p>
                  {p ? (
                    <>
                      <p className="mt-3 font-display">
                        <span className="tabular text-4xl font-extrabold">{p.price}</span>
                        <span className="ml-1 text-sm font-medium text-muted">lekë/l</span>
                      </p>
                      <div className="mt-3 space-y-1">
                        <SourcePill source={p.source} updatedAt={p.updatedAt} now={snapshot.generatedAt} />
                        {p.source === "cap" && <p className="text-xs text-muted">Maksimumi që nga {formatDate(p.updatedAt)}</p>}
                      </div>
                    </>
                  ) : (
                    <p className="mt-3 text-muted">Pa çmim</p>
                  )}
                </Card>
              );
            })}
          </div>
          <Card className="overflow-hidden">
            <MiniMap lat={station.lat} lon={station.lon} color={company.color} />
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
              <Link href={`/harta#${station.lat},${station.lon},14`} className="font-semibold text-brand hover:text-brand-dark">
                Shiko stacionet përreth në hartë
              </Link>
              {station.osmId && (
                <a href={`https://www.openstreetmap.org/${station.osmId}`} className="inline-flex items-center gap-1 text-muted hover:text-ink">
                  <Pencil className="h-3.5 w-3.5" /> Rregullo në OpenStreetMap
                </a>
              )}
            </div>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <h2 className="text-xl font-bold">Raporto çmimin</h2>
            <p className="mb-5 mt-1 text-sm text-muted">Ishe këtu? Ndihmo shoferët e tjerë me çmimin që pe. Pa llogari, në 5 sekonda.</p>
            <ReportForm stationId={station.id} fuels={fuels} />
          </Card>
          <div className="px-2">
            <ClosedForm stationId={station.id} />
          </div>
        </aside>
      </Container>
    </>
  );
}
