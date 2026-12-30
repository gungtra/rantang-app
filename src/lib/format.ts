import type { BaseUnit } from "./constants";

/** Rp12.500 style, no decimals. */
export function formatRupiah(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}Rp${Math.abs(rounded).toLocaleString("id-ID")}`;
}

/** Friendly quantity: 1,5 kg, 250 g, 3 butir. */
export function formatQuantity(
  qty: number,
  baseUnit: BaseUnit,
  alt?: { unit: string | null; size: number | null },
): string {
  if (alt?.unit && alt.size && alt.size > 0) {
    const n = qty / alt.size;
    if (n >= 0.25) return `${formatFraction(roundNice(n))} ${alt.unit}`;
  }
  if (baseUnit === "g") return qty >= 1000 ? `${formatNumber(roundNice(qty / 1000))} kg` : `${formatNumber(Math.round(qty))} g`;
  if (baseUnit === "ml") return qty >= 1000 ? `${formatNumber(roundNice(qty / 1000))} liter` : `${formatNumber(Math.round(qty))} ml`;
  return `${formatFraction(roundNice(qty))} buah`;
}

/** Kitchen fractions for counts: 0.75 → "¾", 1.25 → "1¼"; other values as numbers. */
export function formatFraction(n: number): string {
  const whole = Math.floor(n);
  const quarter = Math.round((n - whole) * 4);
  if (Math.abs(n - (whole + quarter / 4)) > 1e-9) return formatNumber(n);
  if (quarter === 0) return String(whole);
  if (quarter === 4) return String(whole + 1);
  const frac = ["", "¼", "½", "¾"][quarter];
  return whole === 0 ? frac : `${whole}${frac}`;
}

/** Rounds to friendly kitchen fractions (quarters below 10, whole numbers above). */
export function roundNice(n: number): number {
  if (n >= 10) return Math.round(n);
  return Math.round(n * 4) / 4;
}

export function formatNumber(n: number): string {
  return n.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

export function formatMinutes(min: number): string {
  if (min < 60) return `${min} menit`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} jam ${m} menit` : `${h} jam`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/** "Senin, 24 Nov" from YYYY-MM-DD. */
export function formatDayDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${DAYS[dt.getUTCDay()]}, ${d} ${MONTHS[m - 1]}`;
}

/** "24 Nov 2026" from YYYY-MM-DD. */
export function formatDateShort(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "24–30 Nov" for a 7-day window. */
export function formatWeekRange(startDate: string, endDate: string): string {
  const [, m1, d1] = startDate.split("-").map(Number);
  const [, m2, d2] = endDate.split("-").map(Number);
  return m1 === m2 ? `${d1}–${d2} ${MONTHS[m2 - 1]}` : `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]}`;
}

/** Days since a date (for stale price badges). */
export function daysSince(date: Date, now: Date): number {
  return Math.floor((now.getTime() - date.getTime()) / 86_400_000);
}
