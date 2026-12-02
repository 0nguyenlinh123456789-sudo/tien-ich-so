// Compound interest & FIRE (Financial Independence, Retire Early) simulator.
import { requiredMonths } from './retirement-age.js';

// Tuổi nghỉ hưu bình thường khi hết lộ trình: nam 62 (từ 2028), nữ 60 (từ 2035) – Điều 169 Bộ luật Lao động
// 45/2019/QH14 (hiệu lực 01/01/2021), NĐ 135/2020/NĐ-CP Điều 4. Lấy từ retirement-age.js để không lặp số liệu pháp lý.
export const RETIRE_AGE = { male: requiredMonths('male', 2040) / 12, female: requiredMonths('female', 2040) / 12 };

/**
 * @param {object} p
 * @param {number} p.currentAge
 * @param {number} p.initial            current invested savings
 * @param {number} p.monthly            monthly contribution
 * @param {number} p.annualReturn       nominal return % / year
 * @param {number} p.contributionGrowth % / year increase of contribution
 * @param {number} p.annualExpenses     yearly living expenses in today's money
 * @param {number} p.inflation          % / year
 * @param {number} p.withdrawalRate     safe withdrawal rate %, e.g. 4
 * @param {number} p.years              horizon for the table
 */
export function simulateFire(p) {
  const currentAge = Math.max(0, Number(p.currentAge) || 30);
  const initial = Math.max(0, Number(p.initial) || 0);
  let monthly = Math.max(0, Number(p.monthly) || 0);
  const r = (Number(p.annualReturn) || 0) / 100;
  const g = (Number(p.contributionGrowth) || 0) / 100;
  const inf = (Number(p.inflation) || 0) / 100;
  const wr = Math.max(0.5, Number(p.withdrawalRate) || 4) / 100;
  const expenses = Math.max(0, Number(p.annualExpenses) || 0);
  const years = Math.min(70, Math.max(1, Math.round(Number(p.years) || 30)));
  const monthlyRate = Math.pow(1 + r, 1 / 12) - 1;

  const fireNumberToday = expenses / wr;
  let balance = initial;
  let contributed = initial;
  const rows = [];
  const all = []; // mọi năm đã mô phỏng, liên tục – để vẽ biểu đồ theo đúng trục thời gian
  let fireYear = null;
  const maxYears = Math.max(years, 70);

  for (let y = 1; y <= maxYears; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + monthly;
      contributed += monthly;
    }
    const target = fireNumberToday * Math.pow(1 + inf, y);
    const realBalance = balance / Math.pow(1 + inf, y);
    const passiveIncomeMonthly = (balance * wr) / 12;
    const reached = balance >= target && expenses > 0;
    if (reached && fireYear === null) fireYear = y;
    all.push({ year: y, age: currentAge + y, balance, target, reached });
    if (y <= years || (fireYear === y)) {
      rows.push({
        year: y,
        age: currentAge + y,
        contribution: monthly * 12,
        contributed,
        balance,
        interest: balance - contributed,
        realBalance,
        target,
        passiveIncomeMonthly,
        reached
      });
    }
    monthly = monthly * (1 + g);
    if (y >= years && fireYear !== null) break;
  }

  const last = rows.filter((x) => x.year <= years).pop() || rows[rows.length - 1];
  const fireAge = fireYear ? currentAge + fireYear : null;
  return {
    currentAge,
    fireNumberToday,
    fireYear,
    fireAge,
    // Chưa đạt FIRE trong 70 năm, hoặc đạt khi đã tới tuổi nghỉ hưu theo luật của nữ (60) trở lên.
    notEarly: fireAge === null || fireAge >= RETIRE_AGE.female,
    // 'both' = tới/qua tuổi nghỉ hưu của cả nam (62) và nữ (60); 'female' = 60–61: tới tuổi của nữ, chưa tới mốc 62 của nam.
    pastRetire: pastRetire(fireAge),
    lateNote: (lang) => lateNote(fireAge, lang),
    retireAge: RETIRE_AGE,
    rows: rows.filter((x) => x.year <= years || x.year === fireYear),
    // Năm 1..max(years, fireYear) không đứt quãng (rows nhảy thẳng tới năm FIRE khi năm đó ngoài số năm mô phỏng).
    series: all.filter((x) => x.year <= Math.max(years, fireYear || 0)),
    finalBalance: last ? last.balance : initial,
    finalContributed: last ? last.contributed : initial,
    finalInterest: last ? last.balance - last.contributed : 0,
    finalReal: last ? last.realBalance : initial,
    finalMonthly: last ? last.contribution / 12 : 0, // tiền góp mỗi tháng ở năm cuối (đã tính mức tăng hằng năm)
    years,
    // Tiền góp tháng đầu cần có để đạt FIRE trước/đúng tuổi targetAge, giữ nguyên các giả định khác.
    monthlyForAge: (targetAge) => monthlyForFireAge(p, targetAge)
  };
}

/** 'both' (≥ 62), 'female' (60–61) hoặc null (trước 60 / chưa đạt FIRE), theo RETIRE_AGE (Điều 169 BLLĐ 45/2019/QH14). */
export function pastRetire(fireAge) {
  if (fireAge === null || fireAge === undefined || !Number.isFinite(Number(fireAge))) return null;
  if (fireAge >= RETIRE_AGE.male) return 'both';
  if (fireAge >= RETIRE_AGE.female) return 'female';
  return null;
}

/**
 * Mệnh đề giải thích vì sao tuổi FIRE này không còn là nghỉ hưu sớm (không viết hoa đầu câu, không dấu chấm).
 * Đúng cho cả nam và nữ: 60–61 mới chỉ là tuổi nghỉ hưu của nữ. '' nếu trước 60 hoặc chưa đạt FIRE.
 */
export function lateNote(fireAge, lang = 'vi') {
  const k = pastRetire(fireAge), M = RETIRE_AGE.male, F = RETIRE_AGE.female;
  if (!k) return '';
  const n = M - fireAge;
  if (lang === 'en') {
    return k === 'both'
      ? `at or past Vietnam’s statutory retirement age for both men (${M}) and women (${F}), so this is not early retirement`
      : `already the statutory retirement age for women (${F}) and ${n} year${n > 1 ? 's' : ''} short of the men’s age (${M}), so this is hardly early retirement`;
  }
  return k === 'both'
    ? `không còn là nghỉ hưu sớm vì đã tới hoặc qua tuổi nghỉ hưu theo luật của cả nam (${M}) và nữ (${F})`
    : `gần như không còn là nghỉ hưu sớm: đã tới tuổi nghỉ hưu theo luật của nữ (${F}), chỉ còn ${n} năm là tới mốc ${M} của nam`;
}

// "1 triệu", "1,5 triệu", "2 tỷ" / "1 million", "1.5 million" – tiền ngắn gọn cho tiêu đề.
const shortMoney = (n, lang) => {
  const x = Number(n) || 0;
  const [d, w] = x >= 1e9 ? [1e9, lang === 'en' ? 'billion' : 'tỷ'] : x >= 1e6 ? [1e6, lang === 'en' ? 'million' : 'triệu'] : [1, lang === 'en' ? '' : 'đồng'];
  const v = String(+(x / d).toFixed(2));
  return `${lang === 'en' ? v : v.replace('.', ',')}${w ? ` ${w}` : ''}`;
};

/**
 * Tiêu đề trang (thẻ <title>, ≤ 62 ký tự) nói rõ giả định tăng tiền góp mỗi năm, khớp với h1 và số liệu.
 * Dùng cho bước cập nhật dữ liệu (record.title của bản ghi 'fire').
 */
export function fireTitle(p, lang = 'vi') {
  const g = Number(p.contributionGrowth) || 0, age = Math.max(0, Number(p.currentAge) || 30);
  const pc = (x) => (lang === 'en' ? String(Number(x) || 0) : String(Number(x) || 0).replace('.', ','));
  const money = shortMoney(p.monthly, lang);
  if (lang === 'en') {
    return `Invest ${money} VND/month${g ? ` (+${pc(g)}%/yr)` : ''} at ${pc(p.annualReturn)}%: when to retire?`;
  }
  const t = `${age} tuổi góp ${money}/tháng${g ? ` tăng ${pc(g)}%/năm` : ' cố định'}, lãi ${pc(p.annualReturn)}%: về hưu sớm?`;
  return t.length <= 62 ? t : t.replace(': về hưu sớm?', ': hưu sớm?');
}

/**
 * Tiền góp mỗi tháng ở năm đầu (vẫn tăng theo p.contributionGrowth) để đạt FIRE muộn nhất ở tuổi targetAge.
 * Làm tròn lên bội số `step`. null nếu không tính được (tuổi đích ≤ tuổi hiện tại, quá 70 năm, chi tiêu 0).
 */
export function monthlyForFireAge(p, targetAge, step = 10000) {
  const age = Math.max(0, Number(p.currentAge) || 30);
  const n = Math.round(Number(targetAge) - age);
  if (!(n >= 1 && n <= 70) || !(Number(p.annualExpenses) > 0)) return null;
  const ok = (x) => { const f = simulateFire({ ...p, monthly: x, years: n }).fireYear; return f !== null && f <= n; };
  if (ok(0)) return 0;
  let lo = 0, hi = step;
  while (!ok(hi)) { lo = hi; hi *= 2; if (hi > 1e13) return null; }
  while (hi - lo > step / 2) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; }
  return Math.ceil(hi / step) * step;
}

/** Simple compound interest: FV of a lump sum + monthly deposits. */
export function compound({ initial, monthly, annualReturn, years }) {
  const r = Math.pow(1 + (Number(annualReturn) || 0) / 100, 1 / 12) - 1;
  const n = Math.round((Number(years) || 0) * 12);
  const fvLump = (Number(initial) || 0) * Math.pow(1 + r, n);
  const fvAnn = r === 0 ? (Number(monthly) || 0) * n : (Number(monthly) || 0) * ((Math.pow(1 + r, n) - 1) / r);
  const total = fvLump + fvAnn;
  const contributed = (Number(initial) || 0) + (Number(monthly) || 0) * n;
  return { total, contributed, interest: total - contributed };
}

/**
 * Bảng lãi kép từng năm cho chế độ "Tính lãi kép": mỗi dòng là compound() ở mốc cuối năm đó.
 * Cùng quy ước với compound(): lãi nhập gốc hằng tháng (lãi tháng quy đổi từ lãi năm), tiền góp vào cuối mỗi tháng.
 * @returns {{ year: number, contributed: number, interest: number, total: number }[]}
 */
export function compoundTable({ initial, monthly, annualReturn, years }) {
  const p = { initial: Math.max(0, Number(initial) || 0), monthly: Math.max(0, Number(monthly) || 0), annualReturn: Math.max(-99, Number(annualReturn) || 0) };
  const n = Math.min(100, Math.max(0, Math.round(Number(years) || 0)));
  const rows = [];
  for (let y = 1; y <= n; y++) rows.push({ year: y, ...compound({ ...p, years: y }) });
  return rows;
}

/** Số năm để một khoản tiền (không góp thêm) tăng gấp đôi ở lãi kép annualReturn %/năm; null nếu lãi ≤ 0. */
export function doublingYears(annualReturn) {
  const r = Number(annualReturn) / 100;
  return r > 0 ? Math.log(2) / Math.log(1 + r) : null;
}

