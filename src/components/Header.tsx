import { Map } from "lucide-react";
import Link from "next/link";
import { Logo } from "./Logo";
import { DesktopNav } from "./Nav";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="nafta.al, kryefaqja">
          <Logo />
        </Link>
        <DesktopNav />
        <Link
          href="/harta"
          className="flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark"
        >
          <Map className="h-4 w-4" />
          Harta
        </Link>
      </div>
    </header>
  );
}
