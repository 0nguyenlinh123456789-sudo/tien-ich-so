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
export function pension({ sex, years, months = 0, avg, joinedBefore2025 = true }) {
  const y = roundYears(years, months);
  const rate = pensionRate(sex, y);
  const cap = sex === 'f' ? 30 : 35; // years that reach 75%
  const extra = Math.max(0, y - cap);
  const base = (avg * rate) / 100;
  const floored = rate > 0 && joinedBefore2025 && years * 12 + months >= 240 && base < BASE_SALARY;
  return { years: y, rate, monthly: floored ? BASE_SALARY : base, floored, extraYears: extra, extraLump: extra * 0.5 * avg };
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
  const lump = 2 * BASE_SALARY * kids;
  return { months, monthly, children: kids, leavePay: monthly * months, lump, total: monthly * months + lump, secondChild: second };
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
