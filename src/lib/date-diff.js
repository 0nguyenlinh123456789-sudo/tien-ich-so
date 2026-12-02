// Age / date difference in years, months and days (pure; used by DateTool and tested in Node).
import { solarToLunar, yearCanChi, CHI, CHI_EN } from './lunar.js';
import { holidayDaysOff, HOLIDAY_YEARS, isoOf } from './holidays-vn.js';

const DAY = 864e5;
// Local midnight of d. Not `new Date(y, m, d)`: that constructor reads years 0–99 as 1900–1999, so a date typed
// with year 0001 would silently become 1901.
const at0 = (d) => {
  const x = new Date(0);
  x.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
  x.setHours(0, 0, 0, 0);
  return x;
};

// Longest span the tool works with: 200 years. workingDays() walks the range one day at a time, so a date typed
// (or put in the URL) with year 99999 would loop tens of millions of times and freeze the tab.
export const MAX_SPAN_YEARS = 200;
const MAX_SPAN_DAYS = MAX_SPAN_YEARS * 366;
/** true when a and b are valid dates more than MAX_SPAN_YEARS apart ("khoảng thời gian quá dài"). */
export function spanTooLong(a, b) {
  const days = Math.abs(+at0(b) - +at0(a)) / DAY;
  return Number.isFinite(days) && days > MAX_SPAN_DAYS;
}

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

// ───────── Ngày làm việc ─────────
// Ngày nghỉ lễ, Tết và ngày nghỉ bù lấy từ holidays-vn.js (Điều 111 khoản 3, Điều 112 BLLĐ 2019; NQ 28/2026/QH16;
// Thông báo 11483/TB-BNV). Chỉ các năm trong HOLIDAY_YEARS có dữ liệu; năm khác được trả về trong `uncovered`
// để giao diện nói rõ là chưa trừ ngày lễ.
function dayClassifier({ satWork = false, skipHolidays = false } = {}) {
  const rest = satWork ? [0] : [0, 6];
  const byYear = new Map();
  const uncovered = new Set();
  return {
    uncovered,
    /** 'work' | 'rest' | { date, key, comp } for a public holiday / nghỉ bù that is not a weekly rest day */
    classify(d) {
      if (rest.includes(d.getDay())) return 'rest';
      if (!skipHolidays) return 'work';
      const y = d.getFullYear();
      if (!HOLIDAY_YEARS.includes(y)) { uncovered.add(y); return 'work'; }
      if (!byYear.has(y)) byYear.set(y, holidayDaysOff(y, rest));
      const key = isoOf(d), h = byYear.get(y).get(key);
      return h ? { date: key, key: h.key, comp: h.comp } : 'work';
    }
  };
}

/**
 * Working days between a and b (order-free). The earlier date is counted; the later one only when `inclusive`.
 * satWork: thứ Bảy is a working day (weekly rest = Chủ nhật only). skipHolidays: also skip Vietnamese public
 * holidays and nghỉ bù days in the years of HOLIDAY_YEARS.
 * Returns { count, rest, skipped: [{ date, key, comp }], uncovered: [years in the range without holiday data] }.
 * A span longer than MAX_SPAN_YEARS is not counted: { tooLong: true, count: null, rest: null, skipped: [], uncovered: [] }.
 */
export function workingDays(a, b, opts = {}) {
  let s = at0(a), e = at0(b);
  if (spanTooLong(s, e)) return { tooLong: true, count: null, rest: null, skipped: [], uncovered: [] };
  if (e < s) [s, e] = [e, s];
  if (opts.inclusive) e = new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1);
  const c = dayClassifier(opts);
  let count = 0, rest = 0;
  const skipped = [];
  for (const d = new Date(s); d < e; d.setDate(d.getDate() + 1)) {
    const k = c.classify(d);
    if (k === 'work') count++;
    else if (k === 'rest') rest++;
    else skipped.push(k);
  }
  return { count, rest, skipped, uncovered: [...c.uncovered].sort((x, y) => x - y) };
}

/**
 * Date reached after n working days from a (n < 0 goes back; n = 0 returns a itself). The start day is not counted.
 * Same options as workingDays. Returns { date, skipped, uncovered }.
 */
export function addWorkingDays(a, n, opts = {}) {
  const d = at0(a);
  const steps = Math.min(200000, Math.abs(Math.trunc(Number(n) || 0))), dir = n < 0 ? -1 : 1;
  const c = dayClassifier(opts);
  const skipped = [];
  if (isNaN(+d)) return { date: d, skipped, uncovered: [] };
  for (let left = steps; left > 0;) {
    d.setDate(d.getDate() + dir);
    const k = c.classify(d);
    if (k === 'work') left--;
    else if (k !== 'rest') skipped.push(k);
  }
  return { date: d, skipped, uncovered: [...c.uncovered].sort((x, y) => x - y) };
}
