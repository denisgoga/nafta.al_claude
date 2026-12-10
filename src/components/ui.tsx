import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { timeAgo } from "@/lib/format";
import type { Company, PriceSource } from "@/lib/types";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white shadow-[var(--shadow-card)] ${className}`}>{children}</div>;
}

export interface Crumb {
  href?: string;
  label: string;
}

/** Title band at the top of inner pages. */
export function PageHeader({
  crumbs,
  title,
  subtitle,
  children,
}: {
  crumbs?: Crumb[];
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-line bg-white">
      <Container className="py-8 sm:py-10">
        {crumbs && (
          <nav aria-label="Rruga" className="mb-3 flex flex-wrap items-center gap-1 text-sm text-muted">
            <Link href="/" className="hover:text-ink">
              Kryefaqja
            </Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-1">
                <ChevronRight className="h-3.5 w-3.5" />
                {c.href ? (
                  <Link href={c.href} className="hover:text-ink">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-ink">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-base text-muted sm:text-lg">{subtitle}</p>}
        {children && <div className="mt-6">{children}</div>}
      </Container>
    </section>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: { href: string; label: string } }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      {action && (
        <Link href={action.href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark">
          {action.label}
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function initials(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase();
}

/** Round brand badge with the company's color and initials. */
export function Monogram({ company, size = "md" }: { company: Company; size?: "sm" | "md" | "lg" }) {
  const cls = { sm: "h-8 w-8 text-[11px]", md: "h-11 w-11 text-sm", lg: "h-16 w-16 text-xl" }[size];
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl font-display font-bold text-white shadow-sm ${cls}`}
      style={{ background: `linear-gradient(135deg, ${company.color}, color-mix(in srgb, ${company.color} 70%, #000))` }}
      aria-hidden="true"
    >
      {initials(company.name)}
    </span>
  );
}

const PILL: Record<PriceSource, { label: string; cls: string }> = {
  company: { label: "Nga kompania", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  driver: { label: "Nga shoferët", cls: "bg-sky-50 text-sky-700 ring-sky-200" },
  cap: { label: "Tavani zyrtar", cls: "bg-slate-100 text-slate-600 ring-slate-200" },
};

/** Where a price came from, and when for real reports. */
export function SourcePill({ source, updatedAt, now }: { source: PriceSource; updatedAt?: string; now?: string }) {
  const p = PILL[source];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${p.cls}`}>
      {p.label}
      {source !== "cap" && updatedAt && now && <span className="opacity-70">· {timeAgo(updatedAt, new Date(now))}</span>}
    </span>
  );
}

/** Small step line of past values, newest last. */
export function Sparkline({ values, className = "h-10 w-28", stroke = "#34d399" }: { values: number[]; className?: string; stroke?: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const w = 112;
  const h = 40;
  const x = (i: number) => (i / (values.length - 1)) * w;
  const y = (v: number) => (max === min ? h / 2 : 4 + ((max - v) / (max - min)) * (h - 8));
  let d = `M0 ${y(values[0])}`;
  values.slice(1).forEach((v, i) => (d += `H${x(i + 1)}V${y(v)}`));
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true" preserveAspectRatio="none">
      <path d={d} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
