/** Tüm tarihler yerel saat dilimine göre "YYYY-MM-DD" metni olarak tutulur. */

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayStr(): string {
  return toDateStr(new Date());
}

/** Yerel "YYYY-MM-DD HH:MM:SS" zaman damgası */
export function nowLocal(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${toDateStr(d)} ${hh}:${mm}:${ss}`;
}

export function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(s: string, n: number): string {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

/** Haftanın ilk günü Pazartesi */
export function startOfWeek(s: string): string {
  const d = parseDate(s);
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return toDateStr(d);
}

/** Verilen günün içinde bulunduğu haftanın 7 günü (Pzt → Paz) */
export function weekDays(s: string): string[] {
  const start = startOfWeek(s);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/** Bitiş günü dahil son n gün (artan sırada) */
export function lastNDays(n: number, end: string = todayStr()): string[] {
  return Array.from({ length: n }, (_, i) => addDays(end, -(n - 1 - i)));
}

/** İki tarih arasındaki gün farkı (to - from) */
export function daysBetween(from: string, to: string): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86_400_000);
}

export function isValidDateStr(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = parseDate(s);
  return toDateStr(d) === s;
}

/** "YYYY-MM" → o ayın ilk ve son günü */
export function monthRange(ym: string): { start: string; end: string } {
  const [y, m] = ym.split("-").map(Number);
  const start = `${ym}-01`;
  const last = new Date(y, m, 0).getDate();
  return { start, end: `${ym}-${String(last).padStart(2, "0")}` };
}

export function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function isValidMonth(ym: string): boolean {
  return /^\d{4}-\d{2}$/.test(ym) && Number(ym.slice(5, 7)) >= 1 && Number(ym.slice(5, 7)) <= 12;
}

export function weekdayShort(s: string): string {
  return TR_WEEKDAY_SHORT.format(parseDate(s));
}

export function weekdayLong(s: string): string {
  return TR_WEEKDAY_LONG.format(parseDate(s));
}

/** "27 Aralık 2026" */
export function formatLong(s: string): string {
  return TR_DATE_LONG.format(parseDate(s));
}

/** "27 Ara" */
export function formatShort(s: string): string {
  return TR_DATE_SHORT.format(parseDate(s));
}

/** "27 Aralık 2026, Pazar" */
export function formatFull(s: string): string {
  return `${TR_DATE_LONG.format(parseDate(s))}, ${TR_WEEKDAY_LONG.format(parseDate(s))}`;
}

export function formatMonthLabel(ym: string): string {
  return TR_MONTH.format(parseDate(`${ym}-01`));
}

const TR_WEEKDAY_SHORT = new Intl.DateTimeFormat("tr-TR", { weekday: "short" });
const TR_WEEKDAY_LONG = new Intl.DateTimeFormat("tr-TR", { weekday: "long" });
const TR_DATE_LONG = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const TR_DATE_SHORT = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" });
const TR_MONTH = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric" });
