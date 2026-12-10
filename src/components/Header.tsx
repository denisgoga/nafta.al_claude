import Link from "next/link";
import { Logo } from "./Logo";

const NAV = [
  { href: "/nafta", label: "Naftë" },
  { href: "/benzina", label: "Benzinë" },
  { href: "/gazi", label: "Gaz" },
  { href: "/harta", label: "Harta" },
  { href: "/qytetet", label: "Qytetet" },
  { href: "/kompanite", label: "Kompanitë" },
  { href: "/historiku", label: "Historiku" },
];

export function Header() {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <Logo />
          <span>
            nafta<span className="text-brand">.al</span>
          </span>
        </Link>
        <nav aria-label="Kryesore" className="-mx-2 flex flex-1 gap-1 overflow-x-auto text-sm">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="whitespace-nowrap rounded-md px-2 py-1.5 text-muted hover:bg-brand-soft hover:text-brand-dark">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
