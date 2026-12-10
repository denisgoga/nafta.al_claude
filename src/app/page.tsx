import { ArrowRight, BadgeCheck, Landmark, PiggyBank, Store, Users } from "lucide-react";
import Link from "next/link";
import { CitySearch } from "@/components/CitySearch";
import { CityTabs } from "@/components/CityTabs";
import { HeroPrices } from "@/components/HeroPrices";
import { StationList } from "@/components/StationList";
import { Card, Container, Monogram, SectionTitle } from "@/components/ui";
import { getSnapshot } from "@/lib/data/snapshot";
import { formatDate } from "@/lib/format";
import { cheapestFirst } from "@/lib/pricing";

const FEATURED_CITIES = ["tirane", "durres", "vlore", "shkoder", "elbasan", "korce", "fier"];

const STEPS = [
  { icon: Landmark, title: "Bordi vendos tavanin", text: "Çmimi maksimal zyrtar për naftën, benzinën dhe gazin, i përditësuar sapo ndryshon." },
  { icon: Users, title: "Kompanitë dhe shoferët raportojnë", text: "Çmimi real në pompë, nga stacionet vetë ose nga ata që sapo u furnizuan." },
  { icon: PiggyBank, title: "Ti kursen", text: "Shiko më të lirin pranë teje para se të nisesh. Falas, pa reklama të bezdisshme." },
];

export default async function Home() {
  const snapshot = await getSnapshot();
  const { stations, cities, companies } = snapshot;
  const count = (key: "citySlug" | "companySlug", slug: string) => stations.filter((s) => s[key] === slug).length;
  const cityOptions = cities.map((c) => ({ ...c, count: count("citySlug", c.slug) })).sort((a, b) => b.count - a.count);
  const companyCounts = companies.map((c) => ({ ...c, count: count("companySlug", c.slug) })).sort((a, b) => b.count - a.count);
  const reported = stations.some((s) => Object.values(s.prices).some((p) => p.source !== "cap"));

  const tabs = FEATURED_CITIES.map((slug) => cityOptions.find((c) => c.slug === slug))
    .filter((c) => c !== undefined)
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      panel: (
        <>
          <StationList stations={cheapestFirst(stations.filter((s) => s.citySlug === c.slug), "diesel")} fuel="diesel" snapshot={snapshot} limit={6} />
          <Link href={`/qytetet/${c.slug}`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark">
            Të gjitha {c.count} stacionet në {c.name} <ArrowRight className="h-4 w-4" />
          </Link>
        </>
      ),
    }));

  return (
    <>
      <section className="hero-bg text-white">
        <Container className="pb-12 pt-10 sm:pb-16 sm:pt-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Përditësuar më {formatDate(snapshot.generatedAt)}
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Sa kushton nafta <span className="text-emerald-400">sot</span>?
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-300">
            Çmimet në {stations.length.toLocaleString("sq-AL")} stacione në të gjithë Shqipërinë. Gjej më të lirin pranë teje në pak sekonda.
          </p>
          <div className="mt-8">
            <CitySearch cities={cityOptions} />
          </div>
          <div className="mt-10">
            <HeroPrices snapshot={snapshot} />
          </div>
        </Container>
      </section>

      <Container className="mt-14">
        <SectionTitle title={reported ? "Nafta më e lirë sot" : "Stacionet sipas qytetit"} action={{ href: "/nafta", label: "Lista e plotë" }} />
        {!reported && (
          <p className="-mt-2 mb-4 flex items-start gap-2 text-sm text-muted">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            Derisa stacionet dhe shoferët të raportojnë çmimet, shfaqet çmimi tavan zyrtar.
          </p>
        )}
        <CityTabs tabs={tabs} />
      </Container>

      <Container className="mt-16">
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <Card key={title} className="p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">Hapi {i + 1}</p>
              <h3 className="mt-1 text-lg font-bold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
            </Card>
          ))}
        </div>
      </Container>

      <Container className="mt-16">
        <SectionTitle title="Kompanitë" action={{ href: "/kompanite", label: "Të gjitha" }} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {companyCounts
            .filter((c) => c.slug !== "te-pavarura")
            .slice(0, 8)
            .map((c) => (
              <Link
                key={c.slug}
                href={`/kompanite/${c.slug}`}
                className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
              >
                <Monogram company={c} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{c.name}</span>
                  <span className="text-sm text-muted">{c.count} stacione</span>
                </span>
              </Link>
            ))}
        </div>
      </Container>

      <Container className="mt-16">
        <SectionTitle title="Qytetet" action={{ href: "/qytetet", label: "Të gjitha" }} />
        <div className="flex flex-wrap gap-2">
          {cityOptions.slice(0, 24).map((c) => (
            <Link
              key={c.slug}
              href={`/qytetet/${c.slug}`}
              className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium transition hover:border-brand hover:text-brand"
            >
              {c.name}
              <span className="tabular rounded-full bg-slate-100 px-1.5 text-xs text-muted">{c.count}</span>
            </Link>
          ))}
        </div>
      </Container>

      <Container className="mt-16">
        <div className="hero-bg flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10">
              <Store className="h-6 w-6 text-emerald-300" />
            </span>
            <div>
              <h2 className="text-2xl font-bold">Ke stacion karburanti?</h2>
              <p className="mt-1 max-w-lg text-slate-300">Vendos çmimet e tua falas dhe dil i pari te shoferët kur je më i liri në zonë.</p>
            </div>
          </div>
          <Link href="/panel" className="flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 font-semibold text-ink transition hover:bg-emerald-50">
            Paneli për kompanitë <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </>
  );
}
