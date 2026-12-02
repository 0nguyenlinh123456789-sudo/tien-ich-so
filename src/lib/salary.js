// Vietnamese Gross <-> Net salary calculator (tax period 2026).
import TAX from '../config/tax-vn.json';

export const TAX_CONFIG = TAX;

// Regional minimum wage by period (tax-vn.json -> regionalMinWagePeriods, sorted by `from`).
// - from 2026-01-01: ND 293/2025/ND-CP (I 5,310,000 / II 4,730,000 / III 4,140,000 / IV 3,700,000)
// - from 2027-01-01: ND 399/2026/ND-CP Art. 3(1), in force 01/01/2027 per Art. 5(1)
//   (I 5,700,000 / II 5,080,000 / III 4,450,000 / IV 4,040,000)
// The period is picked at call time from the given date (browser: new Date()), so the switch on
// 01/01/2027 happens in the visitor's browser without a rebuild. Only a push to main deploys.
// `until` = first day of the next period (exclusive), null for the latest one.
export const MIN_WAGE_PERIODS = [...TAX.regionalMinWagePeriods]
  .sort((a, b) => a.from.localeCompare(b.from))
  .map((p, i, a) => ({ ...p, until: a[i + 1] ? a[i + 1].from : null }));

const pad2 = (n) => String(n).padStart(2, '0');
const monthYear = (iso) => `${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const monthBefore = (iso) => {
  let y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7)) - 1;
  if (m === 0) { m = 12; y -= 1; }
  return `${pad2(m)}/${y}`;
};

/** "01/2026 – 12/2026" or "từ 01/2027" / "from 01/2027". */
export function periodRange(p, lang = 'vi') {
  if (p.until) return `${monthYear(p.from)} – ${monthBefore(p.until)}`;
  return `${lang === 'en' ? 'from' : 'từ'} ${monthYear(p.from)}`;
}

/** 'YYYY-MM-DD' for a Date (local calendar, not UTC) or for a 'YYYY-MM' / 'YYYY-MM-DD' string. Anything else: today. */
export function toIsoDay(at) {
  if (typeof at === 'string' && /^\d{4}-\d{2}(-\d{2})?$/.test(at)) return at.length === 7 ? `${at}-01` : at;
  const d = at instanceof Date && !Number.isNaN(at.getTime()) ? at : new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** Period in force on `at`; dates before the first period fall back to the first one. */
export function minWagePeriod(at) {
  const day = toIsoDay(at);
  let p = MIN_WAGE_PERIODS[0];
  for (const q of MIN_WAGE_PERIODS) if (q.from <= day) p = q;
  return p;
}

/** Monthly regional minimum wage for region 1..4 on `at` (unknown region -> region 1). */
export function regionalMinWage(region = 1, at) {
  const v = minWagePeriod(at).values;
  return v[String(region)] || v['1'];
}

/**
 * Documents flagged `impact` by scripts/legal-watch.mjs (src/data/legal-updates.json) that are newer
 * than the last check of tax-vn.json (`verifiedAt`). A document counts as unchecked if it was signed
 * (date, dd/mm/yyyy) or first seen by the watcher (checkedAt, yyyy-mm-dd) after that day, so a late
 * upload to the portal is not missed. Pure function: the page passes the JSON at build time.
 */
export function pendingLegalUpdates(items = [], verifiedAt = TAX.verifiedAt || '') {
  const iso = (d) => (typeof d === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(d) ? d.split('/').reverse().join('-') : '');
  return (items || []).filter((i) => {
    if (!i || !i.impact) return false;
    const seen = [iso(i.date), i.checkedAt || ''].sort().pop();
    return seen > verifiedAt;
  });
}

export function progressiveTax(assessable, brackets = TAX.taxBrackets) {
  let remaining = Math.max(0, assessable);
  let lower = 0;
  let total = 0;
  const detail = [];
  for (const b of brackets) {
    const upper = b.upTo == null ? Infinity : b.upTo;
    const span = upper - lower;
    const portion = Math.min(remaining, span);
    const tax = portion > 0 ? portion * b.rate : 0;
    detail.push({ from: lower, to: b.upTo, rate: b.rate, taxable: Math.max(0, portion), tax });
    total += tax;
    remaining -= Math.max(0, portion);
    lower = upper;
  }
  return { total, detail };
}

/**
 * @param {object} p
 * @param {number} p.gross             Monthly gross salary (VND)
 * @param {number} [p.insuranceSalary] Salary used for compulsory insurance (default = gross)
 * @param {number} [p.dependents]
 * @param {number|string} [p.region]   1..4
 * @param {number} [p.nonTaxable]      Tax-exempt allowances included in gross (meal, phone...)
 * @param {Date|string} [p.date]       Salary month (Date or 'YYYY-MM[-DD]'); default today. Picks the
 *                                     regional minimum wage for the BHTN cap: 20 x the wage "tại thời điểm
 *                                     đóng" (Luật Việc làm 74/2025/QH15, khoản 2 Điều 34).
 * @param {'vn'|'foreign'|'nonres'} [p.worker]
 *   'vn' (default): Vietnamese employee.
 *   'foreign': foreign employee who is a tax resident. No unemployment insurance: Luật Việc làm 74/2025/QH15
 *     (in force 01/01/2026) defines "người lao động" as a Vietnamese citizen (khoản 1 Điều 2) and Điều 31 lists
 *     only "người lao động" as BHTN participants. BHXH/BHYT stay unless `noInsurance` is set.
 *   'nonres': non-resident (not meeting khoản 2 Điều 2 Luật Thuế TNCN 109/2025/QH15: 183 days or a regular
 *     residence). PIT = 20% of taxable salary earned in Vietnam, no family deductions and no insurance deduction
 *     (Điều 21 Luật 109/2025/QH15, in force 01/07/2026; khoản 1, 2 Điều 64 NĐ 253/2026/NĐ-CP). Rate in
 *     tax-vn.json → nonResident.salaryRate. No BHTN either (foreign employee).
 * @param {boolean} [p.noInsurance]    Employee outside compulsory BHXH/BHYT/BHTN (nothing withheld).
 */
/** Employer rate for the occupational-accident fund on a given day (NĐ 424/2026/NĐ-CP k1 Đ3: 0,3% for 01/02/2027–31/12/2027). */
export function employerTnldRate(at) {
  const day = toIsoDay(at);
  const p = (TAX.employer.tnldPeriods || []).find((x) => day >= x.from && day <= x.to);
  return p ? p.rate : TAX.employer.tnld;
}

// NĐ 424/2026/NĐ-CP ngày 27/11/2026, hiệu lực 01/02/2027 (khoản 1 Điều 8) = ngày bắt đầu của kỳ tnldPeriods sớm nhất.
export const TNLD_DECREE_FROM = (TAX.employer.tnldPeriods || []).map((p) => p.from).sort()[0] || null;

// Các trường hợp có mức riêng của NĐ 424/2026/NĐ-CP mà công cụ không tự tính (đã đọc bản ký số, trang 2):
// - điểm c khoản 1 Điều 3: 0% trong 12 tháng kể từ tháng thành lập hoặc chuyển đổi đối với doanh nghiệp mới thành lập
//   từ hợp tác xã hoặc chuyển đổi từ hộ kinh doanh, có từ 01 đến 10 người lao động thuộc đối tượng tham gia BHXH bắt
//   buộc; áp dụng với doanh nghiệp thành lập/chuyển đổi từ ngày nghị định có hiệu lực (01/02/2027) đến hết 31/12/2030;
// - điểm d khoản 1 Điều 3: trong thời gian đó nếu có trên 10 người lao động thì từ tháng đó đóng theo điểm a hoặc b;
// - đoạn mở đầu khoản 1 Điều 3: mức đóng này không áp dụng cho lao động là người giúp việc gia đình.
// https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/424_2026_ndcp_27112026-signed.signed.pdf
export const TNLD_SPECIAL_NOTE = {
  vi: 'Theo NĐ 424/2026/NĐ-CP, một số trường hợp có mức riêng: doanh nghiệp mới thành lập từ hợp tác xã hoặc chuyển đổi từ hộ kinh doanh trong giai đoạn 01/02/2027–31/12/2030, có từ 1 đến 10 người lao động tham gia BHXH bắt buộc, đóng 0% trong 12 tháng kể từ tháng thành lập hoặc chuyển đổi (từ tháng có trên 10 người thì đóng theo mức chung); mức đóng này không áp dụng cho lao động là người giúp việc gia đình (điểm c, d khoản 1 Điều 3).',
  en: 'Under Decree 424/2026/ND-CP some cases have their own rate: an enterprise newly formed from a cooperative or converted from a household business between 01/02/2027 and 31/12/2030, with 1–10 employees under compulsory social insurance, pays 0% for 12 months from the month of formation or conversion (the general rate applies from the month it has more than 10); the contribution does not apply to domestic workers (Art. 3(1)(c), (d)).'
};

const dayAfter = (iso) => {
  const d = new Date(Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)) + 1));
  return d.toISOString().slice(0, 10);
};
const pctText = (x, lang) => `${String(+(x * 100).toFixed(2)).replace('.', lang === 'en' ? '.' : ',')}%`;

/**
 * Options of the "Tháng tính lương" select: one per date on which a figure used by grossToNet changes,
 * newest first. Change points = start of every regional-minimum-wage period + start of every employer
 * TNLĐ-BNN rate period + the day after such a period ends (the rate falls back to employer.tnld).
 * Today: 2026-01-01 (NĐ 293/2025), 2027-01-01 (NĐ 399/2026), 2027-02-01 (NĐ 424/2026: 0,3%), 2028-01-01 (0,5%).
 * Each option: { value: 'YYYY-MM-DD', until: next change point | null, minWageSource, tnldRate, label }.
 */
export function salaryDateOptions(lang = 'vi') {
  const points = new Set(MIN_WAGE_PERIODS.map((p) => p.from));
  for (const t of TAX.employer.tnldPeriods || []) {
    points.add(t.from);
    if (t.to && t.to < '9999') points.add(dayAfter(t.to));
  }
  const sorted = [...points].sort();
  const en = lang === 'en';
  return sorted.map((from, i) => {
    const until = sorted[i + 1] || null;
    const source = minWagePeriod(from).source;
    const tnldRate = employerTnldRate(from);
    const range = until && monthBefore(until) === monthYear(from) ? monthYear(from) : periodRange({ from, until }, lang);
    const short = String(source || '').replace(/\/NĐ-CP$/, '');
    const label = en
      ? `${range} (minimum wage ${short} · accident fund ${pctText(tnldRate, 'en')})`
      : `${range.charAt(0).toUpperCase()}${range.slice(1)} (lương tối thiểu ${short} · TNLĐ ${pctText(tnldRate, 'vi')})`;
    return { value: from, until, minWageSource: source, tnldRate, label };
  }).reverse();
}

/** Value of the option in force on `at` (dates before the first change point → the first one). */
export function salaryDateValue(at) {
  const day = toIsoDay(at);
  const asc = salaryDateOptions().map((o) => o.value).reverse();
  let v = asc[0];
  for (const f of asc) if (f <= day) v = f;
  return v;
}

export function grossToNet({ gross, insuranceSalary, dependents = 0, region = 1, nonTaxable = 0, date, worker = 'vn', noInsurance = false }) {
  gross = Math.max(0, Number(gross) || 0);
  const who = worker === 'foreign' || worker === 'nonres' ? worker : 'vn';
  const insured = !(noInsurance === true || noInsurance === 'on' || noInsurance === '1');
  const insBase = !insured ? 0 : insuranceSalary && Number(insuranceSalary) > 0 ? Number(insuranceSalary) : gross;
  const capSocial = TAX.baseSalary * TAX.insuranceCapMultiplier;
  const mw = minWagePeriod(date);
  const minWage = mw.values[String(region)] || mw.values['1'];
  const capUnemployment = minWage * TAX.insuranceCapMultiplier;

  const bhxhBase = Math.min(insBase, capSocial);
  const bhytBase = Math.min(insBase, capSocial);
  const bhtnBase = who === 'vn' ? Math.min(insBase, capUnemployment) : 0;

  const bhxh = Math.round(bhxhBase * TAX.employee.bhxh);
  const bhyt = Math.round(bhytBase * TAX.employee.bhyt);
  const bhtn = Math.round(bhtnBase * TAX.employee.bhtn);
  const insurance = bhxh + bhyt + bhtn;

  const erBhxh = Math.round(bhxhBase * TAX.employer.bhxh);
  const tnldRate = employerTnldRate(date);
  const erTnld = Math.round(bhxhBase * tnldRate);
  const erBhyt = Math.round(bhytBase * TAX.employer.bhyt);
  const erBhtn = Math.round(bhtnBase * TAX.employer.bhtn);
  const employerInsurance = erBhxh + erTnld + erBhyt + erBhtn;

  const taxableIncome = Math.max(0, gross - Math.max(0, Number(nonTaxable) || 0));
  const nonResident = who === 'nonres';
  const personalDeduction = nonResident ? 0 : TAX.personalDeduction;
  const dependentDeduction = nonResident ? 0 : TAX.dependentDeduction * Math.max(0, Number(dependents) || 0);
  const assessable = nonResident ? taxableIncome : Math.max(0, taxableIncome - insurance - personalDeduction - dependentDeduction);
  const flatRate = nonResident ? TAX.nonResident.salaryRate : 0;
  const { total, detail } = nonResident ? { total: assessable * flatRate, detail: [] } : progressiveTax(assessable);
  const pit = Math.round(total);
  const net = gross - insurance - pit;

  return {
    gross,
    worker: who,
    nonResident,
    flatRate,
    insured,
    // Monthly minimum wage applies to monthly-paid employees working full normal hours
    // (khoản 1 Điều 4 NĐ 399/2026/NĐ-CP); a lower figure is only lawful for part-time work.
    belowMinWage: gross > 0 && gross < minWage,
    insBase,
    bhxhBase,
    bhtnBase,
    minWage,
    capUnemployment,
    minWagePeriod: { from: mw.from, until: mw.until, source: mw.source },
    bhxh,
    bhyt,
    bhtn,
    insurance,
    taxableIncome,
    personalDeduction,
    dependentDeduction,
    dependents: Number(dependents) || 0,
    assessable,
    pit,
    brackets: detail,
    net,
    employer: { bhxh: erBhxh, tnld: erTnld, tnldRate, bhyt: erBhyt, bhtn: erBhtn, total: employerInsurance },
    employerCost: gross + employerInsurance,
    effectiveTaxRate: gross > 0 ? pit / gross : 0,
    takeHomeRate: gross > 0 ? net / gross : 0
  };
}

/** Find gross salary producing the requested net (binary search, monotonic). */
export function netToGross(p) {
  const target = Math.max(0, Number(p.net) || 0);
  let lo = target;
  let hi = target * 2 + 50_000_000;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    const r = grossToNet({ ...p, gross: mid, insuranceSalary: p.insuranceSalary });
    if (r.net < target) lo = mid;
    else hi = mid;
    if (hi - lo < 0.5) break;
  }
  const gross = Math.round(hi);
  return grossToNet({ ...p, gross });
}

export function calcSalary(params) {
  const mode = params.mode === 'net' ? 'net' : 'gross';
  const amount = Number(params.amount) || 0;
  return mode === 'net' ? netToGross({ ...params, net: amount }) : grossToNet({ ...params, gross: amount });
}
