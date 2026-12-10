"use client";

import { LocateFixed, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export interface CityOption {
  slug: string;
  name: string;
  count: number;
  lat: number;
  lon: number;
}

function normalize(text: string) {
  return text.toLowerCase().replace(/ë/g, "e").replace(/ç/g, "c");
}

/** Search box that jumps to a city page, plus "near me". */
export function CitySearch({ cities }: { cities: CityOption[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const matches = useMemo(() => {
    const q = normalize(query.trim());
    return (q ? cities.filter((c) => normalize(c.name).includes(q)) : cities).slice(0, 7);
  }, [cities, query]);

  function nearMe() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => router.push(`/harta#${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)},13`),
      () => setLocating(false),
      { timeout: 10_000 },
    );
  }

  return (
    <div className="relative flex w-full max-w-xl flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches[0]) router.push(`/qytetet/${matches[0].slug}`);
          }}
          placeholder="Kërko qytetin, p.sh. Durrës"
          aria-label="Kërko qytetin"
          className="h-14 w-full rounded-2xl border border-white/10 bg-white pl-12 pr-4 text-base text-ink shadow-lg outline-none ring-emerald-400/50 placeholder:text-slate-400 focus:ring-4"
        />
        {open && matches.length > 0 && (
          <ul className="absolute inset-x-0 top-16 z-30 overflow-hidden rounded-2xl border border-line bg-white py-1 text-ink shadow-[var(--shadow-lift)]">
            {matches.map((c) => (
              <li key={c.slug}>
                <button
                  type="button"
                  onMouseDown={() => router.push(`/qytetet/${c.slug}`)}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-slate-50"
                >
                  <span className="font-medium">{c.name}</span>
                  <span className="text-sm text-muted">{c.count} stacione</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button
        type="button"
        onClick={nearMe}
        className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand px-6 font-semibold text-white shadow-lg transition hover:bg-brand-dark"
      >
        <LocateFixed className="h-5 w-5" />
        {locating ? "Duke kërkuar…" : "Pranë meje"}
      </button>
    </div>
  );
}
