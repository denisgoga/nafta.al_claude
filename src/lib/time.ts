/** Converts a wall-clock time in Tirana ("2026-12-05", "14:00") to a UTC ISO string. */
export function tiranaToUtc(date: string, time: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    throw new Error(`Expected YYYY-MM-DD and HH:MM, got "${date}" "${time}"`);
  }
  const asUtc = new Date(`${date}T${time}:00Z`);
  // Offset of Tirana at that moment, e.g. "GMT+1" or "GMT+2".
  const name = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Tirane", timeZoneName: "shortOffset" })
    .formatToParts(asUtc)
    .find((p) => p.type === "timeZoneName")?.value;
  const hours = Number(name?.replace("GMT", "") || 0);
  return new Date(asUtc.getTime() - hours * 3_600_000).toISOString().replace(".000Z", "Z");
}
