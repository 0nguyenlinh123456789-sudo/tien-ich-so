// Due date, gestational age and key dates for the pregnancy tool. Everything here is plain obstetric date
// arithmetic on 'YYYY-MM-DD' strings (no time zone involved): 40 weeks = 280 days from the first day of the
// last period on a 28-day cycle (Naegele's rule), i.e. 266 days from conception.

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY = 864e5;
const pad2 = (n) => String(n).padStart(2, '0');

export const TERM_DAYS = 280;
export const CONCEPTION_TO_DUE = 266;
/** Above this gestational age (42 weeks) the entered date is almost certainly wrong. */
export const MAX_GA_DAYS = 42 * 7;

/** 'YYYY-MM-DD' -> day number (days since 1970-01-01, UTC); NaN when the string is not a real date. */
export function dayNumber(ymd) {
  const m = DATE_RE.exec(String(ymd ?? ''));
  if (!m) return NaN;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(t);
  return d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]) ? Math.round(t / DAY) : NaN;
}
/** day number -> 'YYYY-MM-DD' */
export function ymdOf(n) {
  const d = new Date(n * DAY);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}
export const addDays = (ymd, n) => (Number.isFinite(dayNumber(ymd)) ? ymdOf(dayNumber(ymd) + n) : '');
/** Local calendar date of a Date as 'YYYY-MM-DD' (toISOString() would shift it to UTC: a day early in UTC+7 before 07:00). */
export const localYmd = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
/** Whole months back from a date, clamped to the month's last day (30/04 − 2 months = 28/02). */
export function minusMonths(ymd, n) {
  const m = DATE_RE.exec(String(ymd ?? ''));
  if (!m) return '';
  const total = Number(m[1]) * 12 + (Number(m[2]) - 1) - Math.trunc(n);
  const y = Math.floor(total / 12), mo = total - y * 12;
  const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return `${y}-${pad2(mo + 1)}-${pad2(Math.min(Number(m[3]), last))}`;
}

export const clampCycle = (c) => Math.min(45, Math.max(21, Math.trunc(Number(c)) || 28));

export const METHODS = ['lmp', 'due', 'us', 'conception', 'ivf'];

/**
 * Due date from one of five inputs.
 * - lmp: first day of the last period + 280 days, shifted by (cycle − 28) days
 * - due: a due date already given by a doctor
 * - us: ultrasound date + (280 − gestational age measured that day)
 * - conception: conception date + 266 days
 * - ivf: transfer date + 266 − embryo age in days (day-3 embryo: +263, day-5: +261)
 * `start` is the 28-day-cycle equivalent of the first day of the last period (due − 280); gestational age is
 * counted from it.
 * @returns {{ due: string, start: string } | null} null for a missing or invalid input
 */
export function dueDate({ method = 'lmp', date = '', cycle = 28, gaWeeks = 0, gaDays = 0, embryoDay = 5 } = {}) {
  const n = dayNumber(date);
  if (!Number.isFinite(n)) return null;
  let due;
  if (method === 'due') due = n;
  else if (method === 'us') {
    const ga = Math.trunc(Number(gaWeeks) || 0) * 7 + Math.trunc(Number(gaDays) || 0);
    if (ga < 0 || ga > MAX_GA_DAYS) return null;
    due = n + TERM_DAYS - ga;
  } else if (method === 'conception') due = n + CONCEPTION_TO_DUE;
  else if (method === 'ivf') {
    const e = Math.trunc(Number(embryoDay));
    if (!(e >= 2 && e <= 6)) return null;
    due = n + CONCEPTION_TO_DUE - e;
  } else due = n + TERM_DAYS + (clampCycle(cycle) - 28);
  return { due: ymdOf(due), start: ymdOf(due - TERM_DAYS) };
}

/**
 * Gestational age on `today` for a due date.
 * status: 'future' (not pregnant yet on that date), 'ok', or 'over' (past 42 weeks: check the date).
 * Trimesters as in the tool since launch: 1 = weeks 0–12, 2 = weeks 13–26, 3 = from week 27.
 */
export function gestation(due, today) {
  const d = dayNumber(due), t = dayNumber(today);
  if (!Number.isFinite(d) || !Number.isFinite(t)) return null;
  const days = t - (d - TERM_DAYS);
  const status = days < 0 ? 'future' : days > MAX_GA_DAYS ? 'over' : 'ok';
  const weeks = Math.floor(days / 7);
  return { days, weeks, day: ((days % 7) + 7) % 7, trimester: weeks < 13 ? 1 : weeks < 27 ? 2 : 3, daysLeft: d - t, status };
}

/** First day of each completed week w (w weeks + 0 days) for w = 1..40. */
export function weekStarts(due) {
  const d = dayNumber(due);
  if (!Number.isFinite(d)) return [];
  const start = d - TERM_DAYS;
  return Array.from({ length: 40 }, (_, i) => ({ week: i + 1, date: ymdOf(start + (i + 1) * 7) }));
}

// Screening windows: Bộ Y tế, Quyết định 2818/QĐ-BYT ngày 07/9/2026 (hiệu lực từ ngày ký, thay Quyết định
// 1807/QĐ-BYT ngày 21/4/2020), "Hướng dẫn về chuyên môn kỹ thuật trong sàng lọc, chẩn đoán, điều trị trước sinh và sơ sinh":
// - Điều 4 k2.2: sàng lọc 3 tháng đầu (siêu âm đo khoảng sáng sau gáy + xét nghiệm PAPP-A, free beta hCG – double
//   test) "từ tuần thai thứ 11 đến 13 tuần 6 ngày"; NIPT "có thể thực hiện từ tuần thai thứ 10".
// - Điều 5 k2.1: xét nghiệm máu mẹ 3 tháng giữa (bộ ba, bộ bốn hoặc NIPT cho người chưa sàng lọc 3 tháng đầu)
//   "khi tuổi thai từ 14 tuần đến 21 tuần".
// The decision gives no week range for other visits, so none is shown. Days are counted from `start`.
export const SCREENING = [
  { key: 'nipt', fromDay: 10 * 7, toDay: null },
  { key: 'first', fromDay: 11 * 7, toDay: 13 * 7 + 6 },
  { key: 'second', fromDay: 14 * 7, toDay: 21 * 7 }
];
// Maternity leave may start at most 02 months before the birth: BLLĐ 45/2019/QH14 Điều 139 k1
// (sửa bởi Luật Dân số 113/2025/QH15 Điều 29 k1, hiệu lực 01/07/2026).
export const LEAVE_MONTHS_BEFORE = 2;

/**
 * Key dates for a due date, in time order. state: 'done' | 'now' | 'next' relative to `today`.
 * @returns {{ key: string, from: string, to: string, state: string }[]}
 */
export function keyDates(due, today) {
  const d = dayNumber(due), t = dayNumber(today);
  if (!Number.isFinite(d)) return [];
  const start = d - TERM_DAYS;
  const state = (a, b) => (!Number.isFinite(t) ? 'next' : t > b ? 'done' : t >= a ? 'now' : 'next');
  const list = SCREENING.map((s) => {
    const a = start + s.fromDay, b = s.toDay === null ? null : start + s.toDay;
    return { key: s.key, from: ymdOf(a), to: b === null ? '' : ymdOf(b), state: state(a, b === null ? d : b), at: a };
  });
  const leave = dayNumber(minusMonths(due, LEAVE_MONTHS_BEFORE));
  list.push({ key: 'leave', from: ymdOf(leave), to: '', state: state(leave, d), at: leave });
  list.push({ key: 'due', from: ymdOf(d), to: '', state: state(d, d), at: d });
  return list.sort((x, y) => x.at - y.at).map(({ at, ...rest }) => rest);
}

/** Ovulation view for someone not pregnant yet: ovulation ≈ 14 days before the next period. */
export function ovulation(lmp, cycle = 28) {
  const n = dayNumber(lmp);
  if (!Number.isFinite(n)) return null;
  const c = clampCycle(cycle);
  const ov = n + c - 14;
  return {
    ovulation: ymdOf(ov), fertileFrom: ymdOf(ov - 5), fertileTo: ymdOf(ov + 1), nextPeriod: ymdOf(n + c),
    next: [0, 1, 2].map((k) => ymdOf(n + c * k + c - 14))
  };
}
