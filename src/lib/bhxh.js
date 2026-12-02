// Social insurance benefits under the Social Insurance Law 2024 (Luật BHXH 41/2024/QH15, effective 01/07/2025).
// Lương cơ sở (Nghị định 161/2026/NĐ-CP, from 01/07/2026) is used as the "mức tham chiếu" until one is set.
import TAX from '../config/tax-vn.json';
export const BASE_SALARY = TAX.baseSalary;
// Luật BHXH 41/2024/QH15 Điều 31 k1 điểm đ (hiệu lực 01/07/2025): insured salary is at most 20 × mức tham chiếu
// "tại thời điểm đóng" = 20 × 2.530.000 = 50.600.000 from 01/07/2026. Earlier periods had lower caps, so the
// tool only warns when the input is above today's cap; it never clamps a multi-period average.
export const INSURANCE_CAP = TAX.insuranceCapMultiplier * BASE_SALARY;

// Second child: Luật Dân số 113/2025/QH15 Điều 29 k1–k2 (hiệu lực 01/07/2026, Điều 30 k1).
// NĐ 168/2026/NĐ-CP Điều 2 k1 (hiệu lực 01/07/2026): it applies when, at the time of birth, the mother
// (for the father: his wife) has exactly one living biological child.
export const SECOND_CHILD_FROM = '2026-07-01';
// livingChildren: the mother's living biological children before this birth. birthDate: 'YYYY-MM-DD';
// left empty it means a current or upcoming birth, i.e. on or after 01/07/2026.
export const secondChildRule = (livingChildren = 0, birthDate = '') =>
  Number(livingChildren) === 1 && (!birthDate || String(birthDate) >= SECOND_CHILD_FROM);
const babies = (children) => Math.max(1, Math.trunc(Number(children)) || 1);

// Mức tham chiếu "tại tháng lao động nữ sinh con" (Luật BHXH 41/2024/QH15 Điều 58 k4). While lương cơ sở exists,
// mức tham chiếu = lương cơ sở (Điều 141 k13): 2.340.000 from 01/07/2024 (NĐ 73/2024/NĐ-CP Điều 3 k2),
// 2.530.000 from 01/07/2026 (NĐ 161/2026/NĐ-CP, src/config/tax-vn.json). Births before 01/07/2024 are not
// supported (older levels are not kept here). When lương cơ sở changes, add the new period.
export const REFERENCE_LEVELS = [
  { from: '2024-07-01', value: 2340000 },
  { from: '2026-07-01', value: BASE_SALARY }
];
export const REFERENCE_FROM = REFERENCE_LEVELS[0].from;
/** Mức tham chiếu for a birth date 'YYYY-MM-DD'; empty = a current or upcoming birth; null before 01/07/2024. */
export function referenceLevelAt(birthDate = '') {
  if (!birthDate) return BASE_SALARY;
  let v = null;
  for (const p of REFERENCE_LEVELS) if (String(birthDate) >= p.from) v = p.value;
  return v;
}

// Months beyond whole years: 1–6 count as half a year, 7–11 as a full year.
export const roundYears = (years, months = 0) => years + (months === 0 ? 0 : months <= 6 ? 0.5 : 1);

// Luật BHXH 41/2024/QH15 Điều 70 k3 (hiệu lực 01/07/2025): 1.5 months/year before 2014, 2 months/year from 2014;
// under one year (điểm c): the amount paid, at most 2 months. Điểm a: with time both before and from 2014,
// the odd months before 2014 move into the from-2014 period before rounding.
export function lumpSum({ avg, yBefore = 0, mBefore = 0, yAfter = 0, mAfter = 0 }) {
  const bm = yBefore * 12 + mBefore, am = yAfter * 12 + mAfter;
  // Under one year: equals the amount contributed, capped at 2 months; we only show the cap.
  if (bm + am < 12) return { months: 2, amount: avg * 2, short: true };
  const both = bm > 0 && am > 0;
  const carried = both ? bm % 12 : 0;
  const before = both ? Math.floor(bm / 12) : roundYears(Math.floor(bm / 12), bm % 12);
  const a = am + carried;
  const after = roundYears(Math.floor(a / 12), a % 12);
  const months = before * 1.5 + after * 2;
  return { before, after, carried, months, amount: avg * months, short: false };
}

// Điều 66: women 45% at 15 years; men 40% at 15 years (+1%/year to 20), 45% at 20 years; then +2%/year, max 75%.
export function pensionRate(sex, years) {
  if (years < 15) return 0;
  let r;
  if (sex === 'f') r = 45 + (years - 15) * 2;
  else r = years < 20 ? 40 + (years - 15) : 45 + (years - 20) * 2;
  return Math.min(75, r);
}

// Minimum pension: Luật BHXH 41/2024/QH15 Điều 141 k11 (hiệu lực 01/07/2025): people who had joined BHXH (any kind)
// before 01/07/2025 and have at least 20 full years of COMPULSORY contributions get at least mức tham chiếu,
// which equals lương cơ sở while it exists (Điều 141 k13): 2.530.000 from 01/07/2026 (NĐ 161/2026/NĐ-CP).
// "Đủ 20 năm" counts real months, not the rounded years used for the rate. The form has a single "years paid"
// input, so voluntary years cannot be told apart; the page says the 20 years must be compulsory.
// earlyYears/earlyMonths: how long before the normal retirement age the pension starts (Điều 65 + Điều 66 k3, see
// earlyRetirementCut below). The cut only applies with 20 full years paid; otherwise `earlyIneligible` is set
// and the normal rate is returned. `fullRate` is the rate before the cut, `shortMonths` the months missing to 15 years.
export function pension({ sex, years, months = 0, avg, joinedBefore2025 = true, earlyYears = 0, earlyMonths = 0 }) {
  const y = roundYears(years, months);
  const paid = years * 12 + months;
  // Điều 64 k1: "từ đủ 15 năm trở lên" counts real months (14 years 7 months is not yet 15 years), like the
  // 20-year test below; the half-year rounding only applies to the rate.
  const fullRate = paid < 180 ? 0 : pensionRate(sex, y);
  const wantsEarly = earlyYears * 12 + earlyMonths > 0;
  const earlyIneligible = wantsEarly && fullRate > 0 && paid < EARLY_MIN_MONTHS_PAID;
  const cut = wantsEarly && fullRate > 0 && !earlyIneligible ? earlyRetirementCut(earlyYears, earlyMonths) : 0;
  const rate = Math.max(0, fullRate - cut);
  const cap = sex === 'f' ? 30 : 35; // years that reach 75%
  const extra = Math.max(0, y - cap);
  const base = (avg * rate) / 100;
  const floored = fullRate > 0 && joinedBefore2025 && paid >= 240 && base < BASE_SALARY;
  return {
    years: y, rate, fullRate, cut, earlyIneligible, monthly: floored ? BASE_SALARY : base, floored,
    extraYears: extra, extraLump: extra * 0.5 * avg, shortMonths: Math.max(0, 180 - paid)
  };
}

// Mother: Luật BHXH Điều 53 k1 refers to BLLĐ Điều 139 k1, as amended by Luật Dân số 113/2025/QH15 Điều 29 k1
// (hiệu lực 01/07/2026): 6 months; 7 months for a second child; twins or more: +1 month per baby from the second.
// Paid at 100% of the 6-month average, plus a lump sum of 2 × mức tham chiếu per baby.
// The extra months add up: a second birth that is twins gets 7 + 1 = 8 months, triplets 9. Bộ Nội vụ answered the
// same question this way (lsvn.vn, 11/9/2026: "sinh con thứ hai … mà sinh đôi thì … là 8 tháng").
export function maternity({ avg, children = 1, livingChildren = 0, birthDate = '' }) {
  const kids = babies(children);
  const second = secondChildRule(livingChildren, birthDate);
  const months = (second ? 7 : 6) + (kids - 1);
  const monthly = avg;
  // Điều 58 k4: 2 × mức tham chiếu of the month of birth, per baby.
  // A birth before 01/07/2024 has no level in REFERENCE_LEVELS: never fall back to today's level (that would show
  // a lump sum the family did not get). applies:false, ref/lump/total = null; the caller must not print a figure.
  const ref = referenceLevelAt(birthDate);
  const applies = ref != null;
  const lump = applies ? 2 * ref * kids : null;
  return { months, monthly, children: kids, ref, applies, leavePay: monthly * months, lump, total: applies ? monthly * months + lump : null, secondChild: second };
}

// Father: Luật BHXH 41/2024/QH15 Điều 53 k2: a) 5 working days; b) 7 for a C-section or a baby under 32 weeks;
// c) as amended by Luật Dân số 113/2025/QH15 Điều 29 k2 (hiệu lực 01/07/2026): 10 for twins or a second child,
// +3 per baby from the third; d) 14 for twins delivered by surgery, +3 per baby from the third.
// kind: 'normal' | 'c' (surgery) | 'preterm' (under 32 weeks, no surgery). A single second child born by
// surgery is not named in the text; 10 days (điểm c) is the higher of the points that apply.
export function paternity({ avg, kind = 'normal', children = 1, livingChildren = 0, birthDate = '' }) {
  const kids = babies(children);
  const second = secondChildRule(livingChildren, birthDate);
  let days;
  if (kids >= 2) days = (kind === 'c' ? 14 : 10) + (kids - 2) * 3;
  else if (second) days = 10;
  else days = kind === 'normal' ? 5 : 7;
  // Daily rate = monthly average ÷ 24 working days.
  return { days, amount: (avg / 24) * days, secondChild: second };
}

// Only the father is insured: Luật BHXH 41/2024/QH15 Điều 58 k1 đoạn 2 (hiệu lực 01/07/2025): when the mother
// does not meet Điều 50 k2/k3/k5 but the husband has paid compulsory BHXH for at least 6 of the 12 months before
// the birth (Điều 50 k2), the husband receives the one-time allowance: 2 × mức tham chiếu of the month of birth
// per baby (Điều 58 k4). He also takes his own leave under Điều 53 k2 (see paternity()).
export function fatherLumpSum({ children = 1, birthDate = '' } = {}) {
  const kids = babies(children);
  // Birth before 01/07/2024: no reference level kept here → applies:false and no figure (see maternity()).
  const ref = referenceLevelAt(birthDate);
  if (ref == null) return { children: kids, ref: null, applies: false, lump: null };
  return { children: kids, ref, applies: true, lump: 2 * ref * kids };
}

// Voluntary BHXH: Luật BHXH 41/2024/QH15 Điều 95 k1 (hiệu lực 01/07/2025): 2.000.000 đồng for each child born
// (and each foetus from 22 weeks that dies in the womb or during labour). Điều 94 k1: the mother or the father
// needs 6 months of voluntary (or voluntary + compulsory) contributions in the 12 months before the birth;
// k3: when both parents qualify only one of them receives it; k4: whoever also qualifies under compulsory BHXH
// only gets the compulsory benefit.
export const VOLUNTARY_MATERNITY = 2000000;
export const VOLUNTARY_MATERNITY_FROM = '2025-07-01';
export function voluntaryMaternity({ children = 1, birthDate = '' } = {}) {
  const kids = babies(children);
  const applies = !birthDate || String(birthDate) >= VOLUNTARY_MATERNITY_FROM;
  return { children: kids, applies, amount: applies ? VOLUNTARY_MATERNITY * kids : 0 };
}

// ---- Dates ('YYYY-MM-DD' strings, no time zone involved) ----
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const pad2 = (n) => String(n).padStart(2, '0');
/** Add whole months, clamping to the last day of the target month (31/08 + 6 months = 28/02). */
export function addMonthsYmd(ymd, n) {
  const m = DATE_RE.exec(String(ymd));
  if (!m) return '';
  const total = Number(m[1]) * 12 + (Number(m[2]) - 1) + Math.trunc(n);
  const y = Math.floor(total / 12), mo = total - y * 12;
  const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return `${y}-${pad2(mo + 1)}-${pad2(Math.min(Number(m[3]), last))}`;
}

// Leave plan around a birth or due date. BLLĐ 45/2019/QH14 Điều 139 k1 (sửa bởi Luật Dân số 113/2025/QH15
// Điều 29 k1, hiệu lực 01/07/2026): leave before the birth is at most 02 months; k4: the mother may return early
// after at least 04 months of leave (employer's consent + medical confirmation). The return dates are the day
// after the leave ends, counted in calendar months from the first day of leave.
export function leavePlan({ birthDate, months }) {
  if (!DATE_RE.test(String(birthDate)) || !(months > 0)) return null;
  const earliestStart = addMonthsYmd(birthDate, -2);
  return {
    earliestStart,
    returnIfFromBirth: addMonthsYmd(birthDate, months),
    returnIfEarliest: addMonthsYmd(earliestStart, months),
    earliestReturn: addMonthsYmd(birthDate, 4)
  };
}

// The "12 tháng liền kề trước khi sinh con" used for the 6-month condition (Luật BHXH 41/2024/QH15 Điều 50 k2).
// Thông tư 12/2025/TT-BNV Điều 8 k2 (hiệu lực 01/07/2025): a) born before the 15th: the month of birth is not
// counted; b) born from the 15th and that month has a compulsory contribution: the month of birth is counted
// (without a contribution that month, point a applies). Months are { y, m } with m = 1..12.
export function maternityWindow(birthDate) {
  const m = DATE_RE.exec(String(birthDate));
  if (!m) return null;
  const idx = Number(m[1]) * 12 + (Number(m[2]) - 1);
  const ym = (i) => ({ y: Math.floor(i / 12), m: (i % 12) + 1 });
  const excl = { from: ym(idx - 12), to: ym(idx - 1) };
  if (Number(m[3]) < 15) return { birthMonthCounts: false, ...excl, alt: null };
  return { birthMonthCounts: true, from: ym(idx - 11), to: ym(idx), alt: excl };
}

// BHXH một lần record pages only give a number of years. Contributions "from 2014" cannot exceed the whole
// years elapsed since 01/2014, so the rest must fall before 2014 (1,5 months a year instead of 2,
// Điều 70 k3). This is the most favourable split, hence an upper bound for the amount.
export function splitYearsAt2014(years, now = new Date()) {
  const y = Math.max(0, Math.trunc(Number(years)) || 0);
  const monthsSince = (now.getFullYear() - 2014) * 12 + now.getMonth() + 1;
  const maxAfter = Math.max(0, Math.floor(monthsSince / 12));
  const yAfter = Math.min(y, maxAfter);
  return { yAfter, yBefore: y - yAfter, maxAfter };
}

// Early retirement because of reduced working capacity: Luật BHXH 41/2024/QH15 Điều 66 k3 (hiệu lực 01/07/2025):
// the rate of Điều 66 k1 minus 2% for each year retired before the normal age; under 06 months early: no cut;
// from 06 to under 12 months: 1%. Điều 65 k1: needs 20 years of compulsory contributions and a 61%+ loss of
// working capacity; at most 05 years early (61% to under 81%) or 10 years early (81%+).
export const EARLY_MAX_YEARS = 10;
export const EARLY_MIN_MONTHS_PAID = 240;
export function earlyRetirementCut(years = 0, months = 0) {
  const total = Math.max(0, Math.trunc(Number(years) || 0) * 12 + Math.trunc(Number(months) || 0));
  const rem = total % 12;
  return Math.floor(total / 12) * 2 + (rem >= 6 ? 1 : 0);
}
