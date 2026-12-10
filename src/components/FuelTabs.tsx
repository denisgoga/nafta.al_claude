import Link from "next/link";
import { FUEL_LABEL, FUEL_PATH } from "@/lib/fuels";
import { FUELS, type Fuel } from "@/lib/types";

/** Switches between fuels, keeping the rest of the path (e.g. a city). */
export function FuelTabs({ active, hrefFor }: { active: Fuel; hrefFor?: (fuel: Fuel) => string }) {
  return (
    <div role="tablist" className="inline-flex rounded-lg border border-line bg-white p-1 text-sm">
      {FUELS.map((fuel) => (
        <Link
          key={fuel}
          role="tab"
          aria-selected={fuel === active}
          href={hrefFor ? hrefFor(fuel) : `/${FUEL_PATH[fuel]}`}
          className={`rounded-md px-3 py-1.5 ${fuel === active ? "bg-brand text-white" : "text-muted hover:text-ink"}`}
        >
          {FUEL_LABEL[fuel]}
        </Link>
      ))}
    </div>
  );
}
