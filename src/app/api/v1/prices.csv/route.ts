import { getSnapshot } from "@/lib/data/snapshot";
import { toCsv } from "@/lib/export";

export async function GET() {
  return new Response(toCsv(await getSnapshot()), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="nafta-al-prices.csv"',
      "Access-Control-Allow-Origin": "*",
    },
  });
}
