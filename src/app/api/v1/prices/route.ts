import { getSnapshot } from "@/lib/data/snapshot";
import { exportRows } from "@/lib/export";

export async function GET() {
  const snapshot = await getSnapshot();
  return Response.json(
    {
      generatedAt: snapshot.generatedAt,
      currency: "ALL",
      unit: "liter",
      license: "Prices: CC BY 4.0 nafta.al. Stations: © OpenStreetMap contributors, ODbL 1.0.",
      caps: snapshot.capsNow,
      stations: exportRows(snapshot),
    },
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}
