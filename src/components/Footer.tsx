import Link from "next/link";
import { Logo } from "./Logo";

export const SOURCE_URL = process.env.NEXT_PUBLIC_SOURCE_URL ?? "https://github.com/denisgoga/nafta.al_claude";

const COLUMNS = [
  {
    title: "Çmimet",
    links: [
      { href: "/nafta", label: "Nafta sot" },
      { href: "/benzina", label: "Benzina sot" },
      { href: "/gazi", label: "Gazi sot" },
      { href: "/historiku", label: "Historiku i tavanit" },
    ],
  },
  {
    title: "Eksploro",
    links: [
      { href: "/harta", label: "Harta" },
      { href: "/qytetet", label: "Qytetet" },
      { href: "/kompanite", label: "Kompanitë" },
    ],
  },
  {
    title: "nafta.al",
    links: [
      { href: "/rreth", label: "Rreth nesh dhe pyetje" },
      { href: "/panel", label: "Paneli për kompanitë" },
      { href: "/api/v1/prices", label: "Të dhëna të hapura (API)" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 bg-navy pb-24 text-sm text-slate-400 md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo dark />
          <p className="max-w-xs leading-relaxed">Çmimet e karburantit në çdo stacion në Shqipëri. Falas, të pavarur dhe me kod të hapur.</p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="mb-3 font-semibold text-white">{col.title}</p>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs sm:flex-row sm:justify-between sm:px-6">
          <p>
            Çmimet tavan: Bordi i Transparencës. Stacionet: ©{" "}
            <a className="underline hover:text-white" href="https://www.openstreetmap.org/copyright">
              OpenStreetMap
            </a>{" "}
            (ODbL).
          </p>
          <p>
            Kod i hapur nën AGPL-3.0 ·{" "}
            <a className="underline hover:text-white" href={SOURCE_URL}>
              GitHub
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
