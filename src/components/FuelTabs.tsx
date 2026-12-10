import { Droplet, Flame, Fuel as FuelIcon } from "lucide-react";
import Link from "next/link";
import { FUEL_LABEL, FUEL_PATH } from "@/lib/fuels";
import { FUELS, type Fuel } from "@/lib/types";

export const FUEL_ICON = { diesel: FuelIcon, petrol: Droplet, lpg: Flame } as const;

/** Segmented control to switch fuel, keeping the rest of the path (e.g. a city). */
export function FuelTabs({ active, hrefFor }: { active: Fuel; hrefFor?: (fuel: Fuel) => string }) {
  return (
    <div role="tablist" className="inline-flex rounded-xl bg-slate-100 p-1 text-sm">
      {FUELS.map((fuel) => {
        const Icon = FUEL_ICON[fuel];
        return (
          <Link
            key={fuel}
            role="tab"
            aria-selected={fuel === active}
            href={hrefFor ? hrefFor(fuel) : `/${FUEL_PATH[fuel]}`}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 font-semibold transition ${
              fuel === active ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            <Icon className="h-4 w-4" />
            {FUEL_LABEL[fuel]}
          </Link>
        );
      })}
    </div>
  );
}
