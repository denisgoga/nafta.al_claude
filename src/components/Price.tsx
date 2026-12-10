import { SOURCE_LABEL } from "@/lib/fuels";
import { formatLek, timeAgo } from "@/lib/format";
import type { FuelCap, ShownPrice } from "@/lib/types";

/** A station's price, with how far below the cap it is and where it came from. */
export function Price({ price, cap, now }: { price: ShownPrice; cap?: FuelCap; now: string }) {
  const below = cap && price.source !== "cap" ? Math.round((cap.price - price.price) * 10) / 10 : 0;
  return (
    <div className="text-right">
      <div className={`tabular text-lg font-semibold ${below > 0 ? "text-cheap" : ""}`}>{formatLek(price.price)}</div>
      <div className="text-xs text-muted">
        {price.source === "cap" ? (
          <span title="Asnjë çmim i raportuar ende. Shfaqet çmimi maksimal zyrtar.">{SOURCE_LABEL.cap}</span>
        ) : (
          <>
            {below > 0 && <span className="text-cheap">−{below} nga tavani · </span>}
            {SOURCE_LABEL[price.source]}, {timeAgo(price.updatedAt, new Date(now))}
          </>
        )}
      </div>
    </div>
  );
}
