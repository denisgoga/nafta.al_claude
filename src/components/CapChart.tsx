import { FUEL_LABEL } from "@/lib/fuels";
import { FUELS, type Cap, type Fuel } from "@/lib/types";

const COLORS: Record<Fuel, string> = { diesel: "#059669", petrol: "#f59e0b", lpg: "#0ea5e9" };
const W = 760;
const H = 300;
const PAD = { left: 44, right: 16, top: 16, bottom: 28 };

/** Step chart of the official caps: a price holds until the next decision. */
export function CapChart({ caps, now }: { caps: Cap[]; now: string }) {
  const sorted = [...caps].sort((a, b) => a.effectiveAt.localeCompare(b.effectiveAt));
  if (sorted.length === 0) return null;
  const t0 = Date.parse(sorted[0].effectiveAt);
  const t1 = Math.max(Date.parse(now), t0 + 86_400_000);
  const values = sorted.flatMap((c) => FUELS.map((f) => c[f]).filter((v): v is number => v !== null));
  const lo = Math.floor((Math.min(...values) - 10) / 20) * 20;
  const hi = Math.ceil((Math.max(...values) + 10) / 20) * 20;
  const x = (t: number) => PAD.left + ((t - t0) / (t1 - t0)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + ((hi - v) / (hi - lo)) * (H - PAD.top - PAD.bottom);
  const ticks = Array.from({ length: (hi - lo) / 20 + 1 }, (_, i) => lo + i * 20);
  const months = [] as number[];
  for (let d = new Date(t0); d.getTime() <= t1; d.setUTCMonth(d.getUTCMonth() + 1, 1)) {
    months.push(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  }

  function path(fuel: Fuel): string {
    const pts = sorted.filter((c) => c[fuel] !== null);
    if (pts.length === 0) return "";
    let d = `M${x(Date.parse(pts[0].effectiveAt))} ${y(pts[0][fuel]!)}`;
    for (const c of pts.slice(1)) d += `H${x(Date.parse(c.effectiveAt))}V${y(c[fuel]!)}`;
    return d + `H${x(t1)}`;
  }

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Çmimet tavan sipas datës">
        {ticks.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} stroke="#e2e8f0" />
            <text x={PAD.left - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#64748b">
              {v}
            </text>
          </g>
        ))}
        {months
          .filter((m) => m >= t0)
          .map((m) => (
            <text key={m} x={x(m)} y={H - 8} textAnchor="middle" fontSize="11" fill="#64748b">
              {new Intl.DateTimeFormat("sq-AL", { month: "short", timeZone: "UTC" }).format(m)}
            </text>
          ))}
        {FUELS.map((f) => (
          <path key={f} d={path(f)} fill="none" stroke={COLORS[f]} strokeWidth="3" strokeLinejoin="round" />
        ))}
      </svg>
      <figcaption className="mt-2 flex gap-4 text-sm">
        {FUELS.map((f) => (
          <span key={f} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[f] }} />
            {FUEL_LABEL[f]}
          </span>
        ))}
        <span className="text-muted">lekë/litër</span>
      </figcaption>
    </figure>
  );
}
