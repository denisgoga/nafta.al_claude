const TZ = "Europe/Tirane";

export function formatLek(value: number): string {
  return `${new Intl.NumberFormat("sq-AL", { maximumFractionDigits: 1 }).format(value)} lekë`;
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("sq-AL", {
    timeZone: TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("sq-AL", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

/** "para 3 orësh" style relative time, in Albanian. */
export function timeAgo(iso: string, now: Date = new Date()): string {
  const minutes = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "tani";
  if (minutes < 60) return `para ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `para ${hours} ${hours === 1 ? "ore" : "orësh"}`;
  const days = Math.round(hours / 24);
  return `para ${days} ${days === 1 ? "dite" : "ditësh"}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ë/g, "e")
    .replace(/ç/g, "c")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
