import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import Link from "next/link";
import { previousCap } from "@/lib/caps";
import type { Snapshot } from "@/lib/data/snapshot";
import { formatDate, formatLek } from "@/lib/format";
import { FUEL_LABEL, FUEL_PATH } from "@/lib/fuels";
import { averageReported } from "@/lib/pricing";
import { FUELS, type Fuel } from "@/lib/types";
import { FUEL_ICON } from "./FuelTabs";
import { Sparkline } from "./ui";

function history(snapshot: Snapshot, fuel: Fuel): number[] {
  return [...snapshot.caps]
    .sort((a, b) => a.effectiveAt.localeCompare(b.effectiveAt))
    .map((c) => c[fuel])
    .filter((v): v is number => v !== null);
}

/** The three price tiles in the home hero. */
export function HeroPrices({ snapshot }: { snapshot: Snapshot }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {FUELS.map((fuel) => {
        const cap = snapshot.capsNow[fuel];
        const Icon = FUEL_ICON[fuel];
        const prev = cap ? previousCap(snapshot.caps, fuel, cap.effectiveAt) : null;
        const change = cap && prev !== null ? cap.price - prev : 0;
        const avg = averageReported(snapshot.stations, fuel);
        return (
          <Link
            key={fuel}
            href={`/${FUEL_PATH[fuel]}`}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur transition hover:border-white/25 hover:bg-white/[0.1]"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/10">
                  <Icon className="h-4 w-4 text-emerald-300" />
                </span>
                {FUEL_LABEL[fuel]}
              </span>
              {cap && change !== 0 ? (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                    change < 0 ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"
                  }`}
                >
                  {change < 0 ? <ArrowDownRight className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                  {Math.abs(change)} lekë
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-slate-300">
                  <Minus className="h-3.5 w-3.5" /> pa ndryshim
                </span>
              )}
            </div>
            {cap ? (
              <div className="mt-5 flex items-end justify-between gap-3">
                <p className="font-display text-white">
                  <span className="tabular text-5xl font-extrabold tracking-tight">{cap.price}</span>
                  <span className="ml-1.5 text-base font-medium text-slate-400">lekë/l</span>
                </p>
                <Sparkline values={history(snapshot, fuel)} />
              </div>
            ) : (
              <p className="mt-5 text-slate-400">Pa tavan zyrtar</p>
            )}
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400">
              <span>{cap ? `Tavani që nga ${formatDate(cap.effectiveAt)}` : ""}</span>
              <span className="text-slate-300">{avg ? `Mesatarja ${formatLek(avg.average)}` : "Pa raporte ende"}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
