import Link from "next/link";

export const SOURCE_URL = process.env.NEXT_PUBLIC_SOURCE_URL ?? "https://github.com/denisgoga/nafta.al_claude";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white text-sm text-muted">
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:grid-cols-3">
        <div>
          <p className="font-semibold text-ink">nafta.al</p>
          <p className="mt-1">Çmimet e karburantit në Shqipëri, falas për të gjithë.</p>
        </div>
        <div className="space-y-1">
          <p>
            Çmimet tavan: <span className="text-ink">Bordi i Transparencës</span>
          </p>
          <p>
            Stacionet: ©{" "}
            <a className="underline" href="https://www.openstreetmap.org/copyright">
              OpenStreetMap
            </a>{" "}
            (ODbL)
          </p>
          <p>
            <Link className="underline" href="/api/v1/prices">
              Të dhëna të hapura (API)
            </Link>
          </p>
        </div>
        <div className="space-y-1">
          <p>
            <Link className="underline" href="/rreth">
              Rreth nesh dhe pyetje
            </Link>
          </p>
          <p>
            <Link className="underline" href="/panel">
              Paneli për kompanitë
            </Link>
          </p>
          <p>
            Kodi burimor i hapur (AGPL-3.0):{" "}
            <a className="underline" href={SOURCE_URL}>
              GitHub
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
