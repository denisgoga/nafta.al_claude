import Link from "next/link";
import { previousCap } from "@/lib/caps";
import { companyOf, type Snapshot } from "@/lib/data/snapshot";
import { formatDate, formatLek } from "@/lib/format";
import { FUEL_LABEL, FUEL_PATH } from "@/lib/fuels";
import { averageReported, cheapestFirst } from "@/lib/pricing";
import type { Fuel } from "@/lib/types";

export function FuelCard({ fuel, snapshot }: { fuel: Fuel; snapshot: Snapshot }) {
  const cap = snapshot.capsNow[fuel];
  const prev = cap ? previousCap(snapshot.caps, fuel, cap.effectiveAt) : null;
  const change = cap && prev !== null ? cap.price - prev : 0;
  const avg = averageReported(snapshot.stations, fuel);
  const cheapest = cheapestFirst(snapshot.stations, fuel).find((s) => s.prices[fuel]!.source !== "cap");

  return (
    <Link href={`/${FUEL_PATH[fuel]}`} className="block rounded-xl border border-line bg-white p-5 shadow-sm hover:border-brand">
      <h2 className="font-semibold">{FUEL_LABEL[fuel]}</h2>
      {cap ? (
        <>
          <p className="tabular mt-2 text-3xl font-bold">
            {cap.price}
            <span className="ml-1 text-base font-medium text-muted">lekë/l</span>
          </p>
          <p className="text-sm text-muted">
            Tavani zyrtar që nga {formatDate(cap.effectiveAt)}
            {change !== 0 && (
              <span className={change < 0 ? "text-cheap" : "text-pricey"}>
                {" "}
                ({change > 0 ? "+" : "−"}
                {Math.abs(change)})
              </span>
            )}
          </p>
        </>
      ) : (
        <p className="mt-2 text-muted">Pa tavan zyrtar</p>
      )}
      <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-muted">Mesatarja e raportuar</dt>
          <dd className="tabular">{avg ? `${formatLek(avg.average)} (${avg.count})` : "ende pa raporte"}</dd>
        </div>
        {cheapest && (
          <div className="flex justify-between gap-2">
            <dt className="text-muted">Më e lira</dt>
            <dd className="tabular truncate text-cheap">
              {formatLek(cheapest.prices[fuel]!.price)} · {companyOf(snapshot, cheapest.companySlug).name}
            </dd>
          </div>
        )}
      </dl>
    </Link>
  );
}
