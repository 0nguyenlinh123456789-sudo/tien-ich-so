import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { loanSchedule, compareLoans, effectiveAnnualRate, affordableLoan, affordability, toAnnualRate } = await import('../src/lib/loan.js');
const { getTool } = await import('../src/data/tools.js');
const { buildRecordContent } = await import('../src/lib/seo-content.js');

const n = (x) => Math.round(x).toLocaleString('vi-VN');
const near = (a, b, eps = 0.005) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

test('trả đều (niên kim): 100 triệu, 12%/năm, 12 tháng → 8.884.879 đ/tháng (giá trị sách giáo khoa 8.884,88 trên 100.000)', () => {
  const r = loanSchedule({ principal: 100e6, annualRate: 12, months: 12, method: 'annuity' });
  assert.equal(Math.round(r.firstPayment), 8884879);
  assert.equal(Math.round(r.lastPayment), 8884879);
  assert.equal(Math.round(r.totalInterest), 6618546);
  near(r.rows.at(-1).balance, 0);
  near(r.effectiveRate, 12, 1e-6);
});

test('dư nợ giảm dần (gốc đều): 100 triệu, 12%/năm, 12 tháng → kỳ đầu 9.333.333, kỳ cuối 8.416.667, tổng lãi 6.500.000', () => {
  const r = loanSchedule({ principal: 100e6, annualRate: 12, months: 12, method: 'reducing' });
  assert.equal(Math.round(r.firstPayment), 9333333);
  assert.equal(Math.round(r.lastPayment), 8416667);
  assert.equal(Math.round(r.totalInterest), 6500000); // P × r × (n + 1) / 2
  near(r.effectiveRate, 12, 1e-6);
});

test('lãi phẳng: 10 triệu, 12%/năm, 12 tháng → 933.333 đ/tháng, lãi 1.200.000, tương đương 21,46%/năm dư nợ giảm dần', () => {
  const r = loanSchedule({ principal: 10e6, annualRate: 12, months: 12, method: 'flat' });
  assert.equal(Math.round(r.firstPayment), 933333);
  assert.equal(Math.round(r.lastPayment), 933333);
  assert.equal(Math.round(r.totalInterest), 1200000); // P × 12% × 1 năm
  assert.equal(Math.round(r.totalPaid), 11200000);
  assert.ok(r.rows.every((x) => Math.round(x.interest) === 100000), 'lãi mỗi tháng luôn tính trên 10 triệu ban đầu');
  near(r.rows.at(-1).balance, 0);
  assert.equal(r.effectiveRate.toFixed(2), '21.46');
});

test('lãi phẳng 1,5%/tháng (18%/năm), 20 triệu, 12 tháng → 1.966.667 đ/tháng, tương đương 31,72%/năm', () => {
  assert.equal(toAnnualRate(1.5, 'month'), 18);
  assert.equal(toAnnualRate(9.5, 'year'), 9.5);
  assert.equal(toAnnualRate(9.5), 9.5);
  assert.equal(toAnnualRate(-3, 'month'), 0);
  const r = loanSchedule({ principal: 20e6, annualRate: toAnnualRate(1.5, 'month'), months: 12, method: 'flat' });
  assert.equal(Math.round(r.firstPayment), 1966667);
  assert.equal(Math.round(r.totalInterest), 3600000);
  assert.equal(r.effectiveRate.toFixed(2), '31.72');
});

test('lãi suất tương đương: trả đều ở 12%/năm quy ngược ra đúng 12%; không lãi → 0', () => {
  const pay = (100e6 * 0.01) / (1 - Math.pow(1.01, -12));
  near(effectiveAnnualRate(100e6, Array(12).fill(pay)), 12, 1e-6);
  assert.equal(effectiveAnnualRate(100e6, Array(12).fill(100e6 / 12)), 0);
  assert.equal(effectiveAnnualRate(0, [1, 2]), 0);
  assert.equal(effectiveAnnualRate(100, []), 0);
  assert.equal(loanSchedule({ principal: 10e6, annualRate: 0, months: 12, method: 'flat' }).effectiveRate, 0);
});

test('lãi phẳng luôn đắt hơn dư nợ giảm dần cùng lãi suất; có ưu đãi thì lãi suất thực nằm giữa hai mức', () => {
  for (const months of [6, 12, 24, 36, 60]) {
    const c = compareLoans({ principal: 50e6, annualRate: 15, months });
    assert.ok(c.flat.totalInterest > c.annuity.totalInterest && c.annuity.totalInterest > c.reducing.totalInterest, `${months} tháng`);
    assert.ok(c.flat.effectiveRate > 15 * 1.6, `${months} tháng: ${c.flat.effectiveRate}`);
  }
  const p = loanSchedule({ principal: 1e9, annualRate: 10, months: 240, method: 'annuity', promoMonths: 12, promoRate: 7.5 });
  assert.ok(p.effectiveRate > 7.5 && p.effectiveRate < 10);
  assert.equal(Math.round(p.firstPayment), 8055932);
  assert.equal(Math.round(p.maxPayment), 9592474);
});

test('thu nhập 20 triệu, dành 40%, 10%/năm, 240 tháng → vay được 828.996.950 đ (trả đều) hoặc 640 triệu (gốc đều)', () => {
  const a = affordability({ monthlyIncome: 20e6, ratio: 0.4, annualRate: 10, months: 240 });
  assert.equal(a.budget, 8e6);
  assert.equal(Math.round(a.annuity), 828996950);
  assert.equal(Math.round(a.annuity), Math.round(affordableLoan({ monthlyIncome: 20e6, ratio: 0.4, annualRate: 10, months: 240 })));
  assert.equal(Math.round(a.reducing), 640000000);
  // Vay đúng số đó thì kỳ trả (cao nhất) bằng đúng ngân sách.
  near(loanSchedule({ principal: a.annuity, annualRate: 10, months: 240, method: 'annuity' }).firstPayment, 8e6, 0.01);
  near(loanSchedule({ principal: a.reducing, annualRate: 10, months: 240, method: 'reducing' }).maxPayment, 8e6, 0.01);
});

test('vay được bao nhiêu: trừ nợ đang trả, lãi 0%, đầu vào hỏng', () => {
  assert.equal(affordability({ monthlyIncome: 20e6, ratio: 0.4, existingDebt: 3e6, annualRate: 0, months: 10 }).annuity, 50e6);
  assert.equal(affordability({ monthlyIncome: 20e6, ratio: 0.4, existingDebt: 3e6, annualRate: 0, months: 10 }).reducing, 50e6);
  assert.deepEqual(affordability({ monthlyIncome: 20e6, ratio: 0.4, existingDebt: 9e6, annualRate: 10, months: 240 }), { budget: 0, annuity: 0, reducing: 0 });
  assert.deepEqual(affordability({ monthlyIncome: 'abc', annualRate: 10, months: 12 }), { budget: 0, annuity: 0, reducing: 0 });
  assert.equal(affordability({ monthlyIncome: 10e6, ratio: 5, annualRate: 0, months: 1 }).budget, 10e6); // tỷ lệ tối đa 100%
});

test('FAQ công cụ vay: các số ví dụ khớp src/lib/loan.js; mức 40% được ghi là thông lệ, không phải giới hạn luật định', () => {
  const faq = getTool('loan').faq;
  const vi = faq.map((f) => f.a.vi).join(' '), en = faq.map((f) => f.a.en).join(' ');
  const c = compareLoans({ principal: 100e6, annualRate: 12, months: 12 });
  const f10 = loanSchedule({ principal: 10e6, annualRate: 12, months: 12, method: 'flat' });
  const f20 = loanSchedule({ principal: 20e6, annualRate: 18, months: 12, method: 'flat' });
  const promo = loanSchedule({ principal: 1e9, annualRate: 10, months: 240, method: 'annuity', promoMonths: 12, promoRate: 7.5 });
  const aff = affordability({ monthlyIncome: 20e6, ratio: 0.4, annualRate: 10, months: 240 });
  const nums = [c.reducing.firstPayment, c.reducing.lastPayment, c.reducing.totalInterest, c.annuity.firstPayment, c.annuity.totalInterest,
    f10.firstPayment, f10.totalInterest, f20.firstPayment, f20.totalInterest, promo.firstPayment, promo.maxPayment, aff.annuity];
  for (const x of nums) {
    assert.ok(vi.includes(n(x)), `FAQ tiếng Việt thiếu ${n(x)}`);
    assert.ok(en.includes(Math.round(x).toLocaleString('en-US')), `FAQ tiếng Anh thiếu ${Math.round(x).toLocaleString('en-US')}`);
  }
  for (const r of [f10.effectiveRate, f20.effectiveRate]) {
    assert.ok(vi.includes(r.toFixed(2).replace('.', ',') + '%/năm'));
    assert.ok(en.includes(r.toFixed(2) + '%/year'));
  }
  const dti = faq.find((f) => /40%/.test(f.a.vi));
  assert.match(dti.a.vi, /không phải giới hạn do luật quy định/);
  assert.match(dti.a.en, /not a legal limit/);
  for (const f of faq) for (const l of ['vi', 'en']) assert.doesNotMatch(f.q[l] + f.a[l], /[<>]/, 'FAQ là văn bản thuần');
});

test('trang "vay 50 triệu 1 năm": thêm phép so lãi phẳng; vay dài hạn (240 tháng) không thêm', () => {
  const rec = (params, lang = 'vi') => ({ tool: 'loan', lang, section: 'finance', slug: 'x', params });
  const c = buildRecordContent(rec({ principal: 50e6, months: 12, rate: 10, method: 'reducing', promoMonths: 0, promoRate: 0 }));
  const flat = loanSchedule({ principal: 50e6, annualRate: 10, months: 12, method: 'flat' });
  assert.equal(flat.effectiveRate.toFixed(2), '17.97');
  const last = c.intro.at(-1);
  assert.match(last, /lãi phẳng/);
  assert.ok(last.includes('4.583.333 ₫') && last.includes('5.000.000 ₫') && last.includes('17,97%/năm'), last);
  assert.ok(c.table.some(([k, v]) => /quy ra dư nợ giảm dần/.test(k) && v === '17,97%/năm'));
  assert.equal(c.faq.length, 2);
  assert.match(c.intro[2], /không phải giới hạn do luật quy định/);
  const en = buildRecordContent(rec({ principal: 50e6, months: 12, rate: 10 }, 'en'));
  assert.match(en.intro.at(-1), /17\.97%\/year/);
  assert.match(en.intro[2], /not a legal limit/);
  const long = buildRecordContent(rec({ principal: 1e9, months: 240, rate: 10, method: 'reducing', promoMonths: 0, promoRate: 0 }));
  assert.equal(long.intro.length, 3);
  assert.doesNotMatch(long.intro.join(' ') + long.table.flat().join(' '), /lãi phẳng/);
  // Mô tả trang (lấy từ đoạn đầu) không đổi vì đoạn lãi phẳng nằm cuối.
  assert.match(c.description, /^Khoản vay 50\.000\.000 ₫, thời hạn 12 tháng/);
});
