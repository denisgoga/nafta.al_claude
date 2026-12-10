/** nafta.al mark: a fuel drop on a green tile. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="nafta-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#10b981" />
          <stop offset="1" stopColor="#047857" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#nafta-tile)" />
      <path d="M20 8.5s-8 9.2-8 14.6a8 8 0 0 0 16 0c0-5.4-8-14.6-8-14.6Z" fill="#fff" />
      <path d="M16.6 23.6a3.6 3.6 0 0 0 3.4 3.4" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className={`font-display text-xl font-extrabold tracking-tight ${dark ? "text-white" : "text-ink"}`}>
        nafta<span className="text-brand">.al</span>
      </span>
    </span>
  );
}
