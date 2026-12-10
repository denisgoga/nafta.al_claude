"use client";

import { BarChart3, Building2, Fuel, Home, Map, MapPin } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/nafta", label: "Naftë", match: ["/nafta"] },
  { href: "/benzina", label: "Benzinë", match: ["/benzina"] },
  { href: "/gazi", label: "Gaz", match: ["/gazi"] },
  { href: "/qytetet", label: "Qytetet", match: ["/qytetet"] },
  { href: "/kompanite", label: "Kompanitë", match: ["/kompanite"] },
  { href: "/historiku", label: "Historiku", match: ["/historiku"] },
];

function isActive(path: string, match: string[]) {
  return match.some((m) => path === m || path.startsWith(`${m}/`));
}

export function DesktopNav() {
  const path = usePathname();
  return (
    <nav aria-label="Kryesore" className="hidden items-center gap-1 md:flex">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
            isActive(path, l.match) ? "bg-ink text-white" : "text-muted hover:bg-slate-100 hover:text-ink"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

const TABS = [
  { href: "/", label: "Kryefaqja", icon: Home, match: [] as string[] },
  { href: "/nafta", label: "Çmimet", icon: Fuel, match: ["/nafta", "/benzina", "/gazi", "/stacioni"] },
  { href: "/harta", label: "Harta", icon: Map, match: ["/harta"] },
  { href: "/qytetet", label: "Qytetet", icon: MapPin, match: ["/qytetet"] },
  { href: "/kompanite", label: "Kompanitë", icon: Building2, match: ["/kompanite"] },
  { href: "/historiku", label: "Historiku", icon: BarChart3, match: ["/historiku"] },
];

/** App-style tab bar on phones. */
export function MobileTabBar() {
  const path = usePathname();
  return (
    <nav
      aria-label="Navigimi"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-6">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = href === "/" ? path === "/" : isActive(path, match);
          return (
            <li key={href}>
              <Link href={href} className={`flex flex-col items-center gap-1 py-2 text-[10px] font-medium ${active ? "text-brand" : "text-muted"}`}>
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
