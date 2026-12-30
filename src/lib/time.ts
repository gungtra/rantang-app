/** Time zone used for "today" (WITA by default). */
export const APP_TIMEZONE = process.env.APP_TIMEZONE || "Asia/Makassar";

/** Today's date (YYYY-MM-DD) in the app time zone. */
export function todayISO(now = new Date(), timeZone = APP_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Minutes since midnight (0..1439) in the app time zone. */
export function minutesOfDay(now = new Date(), timeZone = APP_TIMEZONE): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (type: "hour" | "minute") => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

/** "HH:MM" → minutes since midnight. */
export function parseClock(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
