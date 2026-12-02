// Loan / installment calculator: reducing-balance (equal principal), annuity (equal payment)
// and flat rate ("lãi phẳng", interest always charged on the original principal).

/** Quoted rate → percent per year. Finance companies often quote %/month. */
export function toAnnualRate(rate, unit = 'year') {
  const r = Math.max(0, Number(rate) || 0);
  return unit === 'month' ? r * 12 : r;
}

// Longest term the calculators accept: 600 months = 50 years (the form's own max). The schedule loops once per
// month and the page renders one table row per month, so a term taken straight from the URL (?months=3000000)
// must be clamped here or the tab freezes. Not a legal limit.
export const MAX_LOAN_MONTHS = 600;
/** Whole months within 1..MAX_LOAN_MONTHS (anything unusable → 1). */
export function clampLoanMonths(months) {
  const n = Number(months);
  if (Number.isNaN(n)) return 1;
  return Math.min(MAX_LOAN_MONTHS, Math.max(1, Math.round(n)));
}

/**
 * @param {object} p
 * @param {number} p.principal
 * @param {number} p.annualRate   percent per year, e.g. 9.5
 * @param {number} p.months
 * @param {'reducing'|'annuity'|'flat'} p.method
 *   reducing = equal principal, interest on the remaining balance;
 *   annuity  = equal payments, interest on the remaining balance;
 *   flat     = equal principal, interest on the ORIGINAL principal every month.
 * @param {number} [p.promoMonths]  months at promo rate
 * @param {number} [p.promoRate]    promo annual rate percent
 */
export function loanSchedule({ principal, annualRate, months, method = 'reducing', promoMonths = 0, promoRate = 0 }) {
  principal = Math.max(0, Number(principal) || 0);
  const monthsCapped = Number(months) > MAX_LOAN_MONTHS;
  months = clampLoanMonths(months);
  const baseRate = Math.max(0, Number(annualRate) || 0) / 100 / 12;
  const pRate = Math.max(0, Number(promoRate) || 0) / 100 / 12;
  promoMonths = Math.min(months, Math.max(0, Math.round(Number(promoMonths) || 0)));

  const rows = [];
  let balance = principal;
  let totalInterest = 0;
  let totalPaid = 0;
  const equalPrincipal = principal / months;

  for (let m = 1; m <= months; m++) {
    const r = m <= promoMonths ? pRate : baseRate;
    // Lãi phẳng: lãi luôn tính trên số tiền vay ban đầu, dù gốc đã trả bớt.
    const interest = (method === 'flat' ? principal : balance) * r;
    let principalPart;
    let payment;
    if (method === 'annuity') {
      const remaining = months - m + 1;
      payment = r === 0 ? balance / remaining : (balance * r) / (1 - Math.pow(1 + r, -remaining));
      principalPart = payment - interest;
    } else {
      principalPart = Math.min(equalPrincipal, balance);
      payment = principalPart + interest;
    }
    if (m === months) {
      principalPart = balance;
      payment = principalPart + interest;
    }
    balance = Math.max(0, balance - principalPart);
    totalInterest += interest;
    totalPaid += payment;
    rows.push({ month: m, rate: r * 12 * 100, payment, principal: principalPart, interest, balance });
  }

  const first = rows[0] || { payment: 0 };
  const last = rows[rows.length - 1] || { payment: 0 };
  const maxPayment = rows.reduce((a, r) => Math.max(a, r.payment), 0);
  return {
    method, principal, months, monthsCapped, rows, totalInterest, totalPaid,
    firstPayment: first.payment, lastPayment: last.payment, maxPayment,
    // Lãi suất %/năm tính trên dư nợ giảm dần cho đúng dòng tiền này (bằng lãi suất nhập nếu không phải lãi phẳng và không có ưu đãi).
    effectiveRate: effectiveAnnualRate(principal, rows.map((x) => x.payment))
  };
}

/**
 * Lãi suất tương đương tính trên dư nợ giảm dần (%/năm, = lãi suất tháng × 12) của một dòng tiền trả nợ:
 * tìm r/tháng sao cho giá trị hiện tại của các kỳ trả bằng số tiền vay (chia đôi khoảng).
 * Dùng để so một báo giá lãi phẳng của công ty tài chính với lãi suất ngân hàng.
 * @param {number} principal
 * @param {number[]} payments  payment of month 1..n
 * @returns {number} percent per year; 0 when the payments do not exceed the principal
 */
export function effectiveAnnualRate(principal, payments) {
  const P = Number(principal) || 0;
  const list = (payments || []).map((x) => Number(x) || 0);
  if (!(P > 0) || !list.length || list.reduce((a, b) => a + b, 0) <= P) return 0;
  const pv = (r) => list.reduce((a, pay, i) => a + pay / Math.pow(1 + r, i + 1), 0);
  let lo = 0, hi = 1;
  while (pv(hi) > P && hi < 1e6) hi *= 2;
  for (let i = 0; i < 200 && hi - lo > 1e-12; i++) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > P) lo = mid; else hi = mid;
  }
  return ((lo + hi) / 2) * 12 * 100;
}

export function compareLoans(p) {
  return {
    reducing: loanSchedule({ ...p, method: 'reducing' }),
    annuity: loanSchedule({ ...p, method: 'annuity' }),
    flat: loanSchedule({ ...p, method: 'flat' })
  };
}

/** Maximum loan affordable given income: payment <= ratio * income (annuity). */
export function affordableLoan({ monthlyIncome, ratio = 0.4, annualRate, months }) {
  const pay = (Number(monthlyIncome) || 0) * ratio;
  const r = (Number(annualRate) || 0) / 100 / 12;
  months = clampLoanMonths(months);
  if (r === 0) return pay * months;
  return (pay * (1 - Math.pow(1 + r, -months))) / r;
}

/**
 * "Thu nhập X vay được bao nhiêu": khoản vay lớn nhất mà kỳ trả cao nhất không vượt phần thu nhập dành để trả nợ.
 * `ratio` là giả định do người dùng nhập (40% là mức nhiều ngân hàng hay dùng khi thẩm định, KHÔNG phải giới hạn luật định).
 * @param {object} p
 * @param {number} p.monthlyIncome
 * @param {number} [p.ratio]         share of income for all debt repayments, 0..1
 * @param {number} [p.existingDebt]  monthly repayments of other loans
 * @param {number} p.annualRate      percent per year
 * @param {number} p.months
 * @returns {{ budget: number, annuity: number, reducing: number }}
 *   budget = money left for this loan each month; annuity = max loan with equal payments;
 *   reducing = max loan with equal principal (its first payment, the highest one, equals the budget).
 */
export function affordability({ monthlyIncome, ratio = 0.4, existingDebt = 0, annualRate, months }) {
  const income = Math.max(0, Number(monthlyIncome) || 0);
  const share = Math.min(1, Math.max(0, Number(ratio) || 0));
  const n = clampLoanMonths(months);
  const rate = Math.max(0, Number(annualRate) || 0);
  const budget = Math.max(0, income * share - Math.max(0, Number(existingDebt) || 0));
  const r = rate / 100 / 12;
  return {
    budget,
    annuity: affordableLoan({ monthlyIncome: budget, ratio: 1, annualRate: rate, months: n }),
    reducing: budget / (1 / n + r)
  };
}
