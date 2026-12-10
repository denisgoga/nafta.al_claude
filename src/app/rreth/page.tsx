import type { Metadata } from "next";
import Link from "next/link";
import { SOURCE_URL } from "@/components/Footer";
import { Card, Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Rreth nesh dhe pyetje", description: "Si i mbledh nafta.al çmimet e karburantit." };

const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: "Nga vijnë çmimet?",
    a: (
      <>
        Nga tre burime, sipas radhës: (1) kompanitë që vendosin çmimet në panelin tonë, (2) shoferët që raportojnë çmimin në pompë,
        (3) çmimi tavan i Bordit të Transparencës, kur nuk kemi çmim tjetër. Te çdo çmim shkruhet burimi dhe koha.
      </>
    ),
  },
  {
    q: "Çfarë është çmimi tavan?",
    a: "Është çmimi maksimal me pakicë që vendos Bordi i Transparencës për naftën, benzinën dhe gazin. Asnjë stacion nuk mund të shesë më shtrenjtë, por mund të shesë më lirë.",
  },
  {
    q: "Sa shpesh përditësohen?",
    a: "Tavani përditësohet sapo Bordi publikon vendimin e ri. Çmimet e kompanive dhe të shoferëve shfaqen brenda pak minutash. Çmimet e vjetra se vendimi i fundit i Bordit nuk shfaqen më.",
  },
  {
    q: "Si i mbroni çmimet nga gabimet?",
    a: "Nuk pranojmë çmime mbi tavanin ose shumë më poshtë tij, dhe kufizojmë numrin e raporteve për person. Çmimi i kompanisë ka përparësi ndaj raporteve të shoferëve.",
  },
  {
    q: "Jam pronar stacioni. Si i vendos çmimet?",
    a: (
      <>
        Falas, te <Link className="underline" href="/panel">paneli për kompanitë</Link>. Na shkruani që t&apos;ju lidhim llogarinë me stacionet tuaja.
      </>
    ),
  },
  {
    q: "A janë të hapura të dhënat?",
    a: (
      <>
        Po. Çmimet janë në <Link className="underline" href="/api/v1/prices">JSON</Link> dhe{" "}
        <Link className="underline" href="/api/v1/prices.csv">CSV</Link>. Lista e stacioneve vjen nga OpenStreetMap nën licencën ODbL. Kodi i
        faqes është i hapur nën AGPL-3.0 në <a className="underline" href={SOURCE_URL}>GitHub</a>.
      </>
    ),
  },
  {
    q: "Mungon një stacion ose ka emër të gabuar?",
    a: (
      <>
        Shtojeni ose rregullojeni në <a className="underline" href="https://www.openstreetmap.org">OpenStreetMap</a>. E marrim listën prej andej çdo javë.
      </>
    ),
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Rreth nesh" }]}
        title="Rreth nafta.al"
        subtitle="nafta.al tregon çmimin e sotëm të karburantit në çdo stacion në Shqipëri, që të furnizoheni aty ku kushton më pak. Falas dhe me kod të hapur."
      />
      <Container className="mt-8 max-w-3xl">
        <div className="space-y-3">
          {FAQ.map((item) => (
            <Card key={item.q} className="p-0">
              <details className="group p-5" open={item === FAQ[0]}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold">
                  {item.q}
                  <span className="text-xl text-muted transition group-open:rotate-45">+</span>
                </summary>
                <div className="mt-3 leading-relaxed text-muted [&_a]:font-medium [&_a]:text-brand">{item.a}</div>
              </details>
            </Card>
          ))}
        </div>
      </Container>
    </>
  );
}
