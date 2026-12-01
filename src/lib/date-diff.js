// Age / date difference in years, months and days (pure; used by DateTool and tested in Node).
import { solarToLunar, yearCanChi, CHI, CHI_EN } from './lunar.js';

const DAY = 864e5;
const at0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Date d plus n whole months; a day that the target month lacks (29–31) becomes that month's last day. */
export function addMonthsClamped(d, n) {
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), last));
}

/**
 * [years, months, days] from a to b (a ≤ b): the most whole months that fit, each counted from a itself
 * (31/1 + 1 month = 28 or 29/2, + 2 months = 31/3), then the leftover days. Never negative.
 */
export function ymdDiff(a, b) {
  const s = at0(a), e = at0(b);
  if (e < s) return ymdDiff(e, s);
  let months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
  if (addMonthsClamped(s, months) > e) months--;
  const days = Math.round((+e - +addMonthsClamped(s, months)) / DAY);
  return [Math.floor(months / 12), months % 12, days];
}

/** Birthdays around date b: the last one on or before b and the next one after it (29/2 → 28/2 in common years). */
export function birthdays(birth, b) {
  const [y] = ymdDiff(birth, b);
  return { last: addMonthsClamped(at0(birth), 12 * y), next: addMonthsClamped(at0(birth), 12 * (y + 1)) };
}

/**
 * Tuổi mụ (East Asian age): 1 at birth, +1 at each Tết, so = lunar year of b − lunar year of birth + 1.
 * Also the lunar birth year's can chi and zodiac animal (born before Tết = previous lunar year).
 */
export function lunarAge(birth, b) {
  if (!(birth.getFullYear() >= 1800 && b.getFullYear() <= 2199)) return null;
  const lb = solarToLunar(birth.getDate(), birth.getMonth() + 1, birth.getFullYear());
  const lt = solarToLunar(b.getDate(), b.getMonth() + 1, b.getFullYear());
  const cc = yearCanChi(lb.year);
  return { age: lt.year - lb.year + 1, lunarYear: lb.year, canChi: cc.text, animal: CHI[cc.chi], animalEn: CHI_EN[cc.chi] };
}
