/** Date helpers working on UTC calendar dates (no time-zone drift). */

export const parseISODate = (s: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 ? d : null;
};

export const toISODate = (d: Date) => d.toISOString().slice(0, 10);

/** DD-MM-YYYY as required for display. */
export const formatDMY = (d: Date) =>
  `${String(d.getUTCDate()).padStart(2, "0")}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${d.getUTCFullYear()}`;

export const addDays = (d: Date, days: number) => new Date(d.getTime() + days * 86400000);

export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000);

/** Gregorian Easter Sunday (Anonymous Gregorian algorithm). */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

const firstSunday = (year: number, month: number) => {
  const d = new Date(Date.UTC(year, month, 1));
  return addDays(d, (7 - d.getUTCDay()) % 7);
};

/** Lithuanian public holidays (Labour Code, art. 123) as ISO dates. */
export function lithuanianHolidays(year: number): Set<string> {
  const fixed = ["01-01", "02-16", "03-11", "05-01", "06-24", "07-06", "08-15", "11-01", "11-02", "12-24", "12-25", "12-26"];
  const set = new Set(fixed.map((md) => `${year}-${md}`));
  const easter = easterSunday(year);
  set.add(toISODate(easter));
  set.add(toISODate(addDays(easter, 1)));
  set.add(toISODate(firstSunday(year, 4))); // Mother's Day
  set.add(toISODate(firstSunday(year, 5))); // Father's Day
  return set;
}

/** Working days (Mon–Fri, excluding LT public holidays) in [start, end] inclusive. */
export function workingDays(start: Date, end: Date): number {
  let from = start;
  let to = end;
  if (from > to) [from, to] = [to, from];
  const cache = new Map<number, Set<string>>();
  let count = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const dow = d.getUTCDay();
    if (dow === 0 || dow === 6) continue;
    const y = d.getUTCFullYear();
    if (!cache.has(y)) cache.set(y, lithuanianHolidays(y));
    if (cache.get(y)!.has(toISODate(d))) continue;
    count++;
  }
  return count;
}

/** `d` plus whole months, clamped to the last day of the target month (31 Jan + 1 month = 28/29 Feb). */
export function addMonthsClamped(d: Date, months: number): Date {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), lastDay)));
}

/**
 * Full years, months and remaining days from `birth` to `ref` (ref ≥ birth).
 * Month anniversaries falling on a non-existent day are clamped to the month end,
 * so a 29 February birthday is reached on 28 February in non-leap years.
 */
export function ageBetween(birth: Date, ref: Date) {
  let total = (ref.getUTCFullYear() - birth.getUTCFullYear()) * 12 + (ref.getUTCMonth() - birth.getUTCMonth());
  let anchor = addMonthsClamped(birth, total);
  if (anchor > ref) {
    total -= 1;
    anchor = addMonthsClamped(birth, total);
  }
  return { years: Math.floor(total / 12), months: total % 12, days: daysBetween(anchor, ref), totalDays: daysBetween(birth, ref) };
}
