import type { Region } from "./data";

/** Años cumplidos hoy, con la fecha de calendario de España. */
export function ageOn(birth: { y: number; m: number; d: number }, now = new Date()): number | null {
  const { y, m, d } = birth;
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
  const [ty, tm, td] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(now).split("-").map(Number) as [number, number, number];
  const age = ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
  return age < 0 || age > 120 ? null : age;
}

export function isSaleBlocked(p: Pick<Region, "blockedFrom" | "blockedTo">, now = new Date()) {
  if (p.blockedFrom === undefined || p.blockedTo === undefined || p.blockedFrom === p.blockedTo) return false;
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", hourCycle: "h23" }).format(now));
  return p.blockedFrom < p.blockedTo ? h >= p.blockedFrom && h < p.blockedTo : h >= p.blockedFrom || h < p.blockedTo;
}
