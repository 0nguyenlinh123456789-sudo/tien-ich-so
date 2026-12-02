// Wave 2, package p1 (lương & thuế người làm công). Mỗi số liệu pháp lý ghi văn bản, điều khoản và ngày hiệu lực
// trong tên test; bản gốc đã đọc: Công báo số 37 ngày 22/01/2026 (Luật 109/2025/QH15), Công báo số 401, 402 ngày
// 16/7/2026 (NĐ 252/2026/NĐ-CP, NĐ 253/2026/NĐ-CP), Công báo số 993+994 ngày 26/12/2019 (BLLĐ 45/2019/QH14),
// toàn văn Luật Việc làm 74/2025/QH15 trên xaydungchinhsach.chinhphu.vn, NĐ 399/2026/NĐ-CP (datafiles.chinhphu.vn).
import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { annualSettlement, settlementDeadlines, makeupPhrase, filingAdvice, OTHER_DEDUCTION_CAPS, SMALL_TAX_EXEMPT, SIDE_INCOME_MONTHLY_LIMIT } = await import('../src/lib/pit-annual.js');
const { grossToNet, netToGross, calcSalary, TAX_CONFIG } = await import('../src/lib/salary.js');
const { terminationOutcome, TERMINATION_REASONS, severance, jobLoss, unemployment, countedMonths } = await import('../src/lib/severance.js');
const { serializeForm, applyParams } = await import('../src/scripts/live-form.js');
const { buildRecordContent } = await import('../src/lib/seo-content.js');
const { getTool } = await import('../src/data/tools.js');
const { fmtMoney } = await import('../src/lib/format.js');

const base = { totalTaxableIncome: 360_000_000, insurance: 37_800_000, dependentMonths: 0, withheld: 0 };

test('quyết toán 2026: chi khám chữa bệnh trừ tối đa 23 triệu/năm, học phí tối đa 24 triệu/năm (điểm a, b khoản 2 Điều 49 NĐ 253/2026/NĐ-CP, hiệu lực 01/7/2026, áp dụng kỳ tính thuế 2026)', () => {
  assert.equal(OTHER_DEDUCTION_CAPS.medicalYear, 23_000_000);
  assert.equal(OTHER_DEDUCTION_CAPS.educationYear, 24_000_000);
  const none = annualSettlement(base);
  assert.equal(none.assessable, 360_000_000 - 37_800_000 - 186_000_000);
  assert.equal(none.otherDeductions, 0);
  assert.equal(none.mustSelfFile, false);
  const r = annualSettlement({ ...base, medical: 30_000_000, education: 20_000_000 });
  assert.deepEqual(r.medical, { claimed: 30_000_000, allowed: 23_000_000, capped: true, cap: 23_000_000 });
  assert.deepEqual(r.education, { claimed: 20_000_000, allowed: 20_000_000, capped: false, cap: 24_000_000 });
  assert.equal(r.assessable, none.assessable - 43_000_000);
  assert.equal(r.otherSaving, none.tax - r.tax);
  assert.ok(r.otherSaving > 0);
  const over = annualSettlement({ ...base, education: 99_000_000 });
  assert.equal(over.education.allowed, 24_000_000);
});

test('quyết toán 2026: đóng góp từ thiện, nhân đạo được trừ, nghị định không đặt trần (khoản 1 Điều 49 NĐ 253/2026/NĐ-CP; khoản 1 Điều 11 Luật 109/2025/QH15); thu nhập tính thuế không âm', () => {
  const r = annualSettlement({ ...base, charity: 10_000_000 });
  assert.equal(r.charity, 10_000_000);
  assert.equal(r.assessable, 360_000_000 - 37_800_000 - 186_000_000 - 10_000_000);
  const big = annualSettlement({ ...base, charity: 900_000_000 });
  assert.equal(big.assessable, 0);
  assert.equal(big.tax, 0);
  const bad = annualSettlement({ ...base, charity: -5, medical: NaN, education: 'x' });
  assert.equal(bad.otherDeductions, 0);
});

test('quyết toán 2026: bảo hiểm hưu trí bổ sung, hưu trí tự nguyện, nhân thọ trừ tối đa 3 triệu/tháng (điểm a khoản 2 Điều 46 NĐ 253/2026/NĐ-CP, hiệu lực 01/7/2026)', () => {
  assert.equal(OTHER_DEDUCTION_CAPS.pensionLifeMonth, 3_000_000);
  const full = annualSettlement({ ...base, pension: 40_000_000, pensionMonths: 12 });
  assert.equal(full.pension.allowed, 36_000_000);
  assert.equal(full.pension.capped, true);
  const half = annualSettlement({ ...base, pension: 40_000_000, pensionMonths: 6 });
  assert.equal(half.pension.allowed, 18_000_000);
  const dflt = annualSettlement({ ...base, pension: 10_000_000, pensionMonths: 0 });
  assert.equal(dflt.pension.months, 12);
  assert.equal(dflt.pension.allowed, 10_000_000);
  // Khoản này không thuộc Điều 49 nên không buộc tự quyết toán.
  assert.equal(full.mustSelfFile, false);
});

test('có giảm trừ y tế, học phí, từ thiện thì phải tự quyết toán (khoản 3 Điều 51 NĐ 253/2026/NĐ-CP, kỳ tính thuế 2026)', () => {
  assert.equal(annualSettlement({ ...base, medical: 1 }).mustSelfFile, true);
  assert.equal(annualSettlement({ ...base, education: 1 }).mustSelfFile, true);
  assert.equal(annualSettlement({ ...base, charity: 1 }).mustSelfFile, true);
  assert.deepEqual(filingAdvice({ sources: 'one', claimsOther: true }), { result: 'self', reason: 'deductions', canAuthorize: false });
});

test('ủy quyền quyết toán: một nơi trả lương, HĐ từ 3 tháng, đang làm ở đó; thu nhập nơi khác bình quân không quá 15 triệu/tháng đã khấu trừ 10% (khoản 1, 2 Điều 51 NĐ 253/2026/NĐ-CP)', () => {
  assert.equal(SIDE_INCOME_MONTHLY_LIMIT, 15_000_000);
  assert.equal(filingAdvice({ sources: 'one' }).result, 'authorize');
  assert.equal(filingAdvice({ sources: 'onePlus' }).result, 'authorize');
  assert.deepEqual(filingAdvice({ sources: 'multi' }), { result: 'self', reason: 'sources', canAuthorize: false });
  assert.equal(filingAdvice({ sources: 'garbage' }).result, 'authorize');
  assert.equal(filingAdvice().result, 'authorize');
});

test('hạn quyết toán năm 2026: nơi trả thu nhập 31/03/2027, cá nhân 30/04/2027 (điểm a, c khoản 5 Điều 10 NĐ 252/2026/NĐ-CP, hiệu lực 01/7/2026); 30/4 là ngày lễ nên lùi sang ngày làm việc liền kề (khoản 7 Điều 3)', () => {
  const d = settlementDeadlines(2026);
  assert.deepEqual(d.payer, { nominal: '2027-03-31', earliest: '2027-03-31', moved: false });
  assert.equal(d.self.nominal, '2027-04-30');
  // 30/4/2027 thứ Sáu (lễ), 1/5 thứ Bảy (lễ), 2/5 Chủ nhật → sớm nhất thứ Hai 3/5/2027.
  assert.equal(d.self.earliest, '2027-05-03');
  assert.equal(d.self.moved, true);
  // 31/3/2029 là thứ Bảy → thứ Hai 2/4/2029; 30/4/2029 thứ Hai (lễ), 1/5 thứ Ba (lễ) → thứ Tư 2/5/2029.
  const d28 = settlementDeadlines(2028);
  assert.deepEqual(d28.payer, { nominal: '2029-03-31', earliest: '2029-04-02', moved: true });
  assert.equal(d28.self.earliest, '2029-05-02');
  // Khoản 7 Điều 3 NĐ 252/2026/NĐ-CP + khoản 3 Điều 111 BLLĐ 2019: 1/5/2027 là thứ Bảy → thứ Hai 3/5 có thể là ngày
  // nghỉ bù, khi đó hạn là 04/05/2027. Trang chỉ ghi "hoặc … nếu … được nghỉ bù", không khẳng định.
  assert.deepEqual(d.self.makeup, { holidays: ['2027-05-01'], days: ['2027-05-03'], deadline: '2027-05-04' });
  assert.equal(makeupPhrase(d.self.makeup, 'vi'), 'hoặc 04/05/2027 nếu thứ Hai 3/5 được nghỉ bù cho 1/5 (thứ Bảy)');
  assert.equal(makeupPhrase(d.self.makeup, 'en'), 'or 04/05/2027 if Monday 3/5 is taken as compensatory leave for 1/5 (Saturday)');
  // Câu hỏi thường gặp của công cụ ghi đúng hai ngày này.
  const pitFaq = getTool('pitannual').faq.find((f) => f.q.vi.startsWith('Hạn quyết toán thuế TNCN năm 2026'));
  assert.ok(pitFaq.a.vi.includes(`03/05/2027, ${makeupPhrase(d.self.makeup, 'vi')}`));
  assert.ok(pitFaq.a.en.includes(`03/05/2027, ${makeupPhrase(d.self.makeup, 'en')}`));
  // 30/4/2029 thứ Hai, 1/5 thứ Ba: không ngày lễ nào trùng cuối tuần → không có khả năng nghỉ bù.
  assert.equal(d28.self.makeup, null);
  assert.equal(makeupPhrase(null), '');
  // 30/4/2028 Chủ nhật, 1/5 thứ Hai → sớm nhất thứ Ba 2/5/2028; nếu 2/5 nghỉ bù cho 30/4 thì 03/05/2028.
  const d27 = settlementDeadlines(2027);
  assert.equal(d27.self.earliest, '2028-05-02');
  assert.deepEqual(d27.self.makeup, { holidays: ['2028-04-30'], days: ['2028-05-02'], deadline: '2028-05-03' });
  assert.equal(settlementDeadlines(2025), null); // trước khi NĐ 252/2026 có hiệu lực
  assert.equal(settlementDeadlines('abc'), null);
});

test('số thuế phải nộp thêm sau quyết toán từ 50.000 đồng trở xuống được miễn (điểm a khoản 2 Điều 32 NĐ 252/2026/NĐ-CP, hiệu lực 01/7/2026)', () => {
  assert.equal(SMALL_TAX_EXEMPT, 50_000);
  const tax = annualSettlement(base).tax;
  assert.equal(annualSettlement({ ...base, withheld: tax - 50_000 }).smallExempt, true);
  assert.equal(annualSettlement({ ...base, withheld: tax - 50_001 }).smallExempt, false);
  assert.equal(annualSettlement({ ...base, withheld: tax }).smallExempt, false);
  assert.equal(annualSettlement({ ...base, withheld: tax + 1 }).smallExempt, false);
});

test('cá nhân không cư trú: thuế 20% trên tiền lương, không giảm trừ gia cảnh (Điều 21 Luật Thuế TNCN 109/2025/QH15, hiệu lực 01/7/2026; khoản 1 Điều 64 NĐ 253/2026/NĐ-CP)', () => {
  assert.equal(TAX_CONFIG.nonResident.salaryRate, 0.2);
  const r = grossToNet({ gross: 50_000_000, worker: 'nonres', dependents: 3, noInsurance: true });
  assert.equal(r.pit, 10_000_000);
  assert.equal(r.insurance, 0);
  assert.equal(r.net, 40_000_000);
  assert.equal(r.personalDeduction, 0);
  assert.equal(r.dependentDeduction, 0);
  assert.deepEqual(r.brackets, []);
  // Phụ cấp không chịu thuế vẫn được loại khỏi thu nhập chịu thuế (khoản 2 Điều 64).
  assert.equal(grossToNet({ gross: 50_000_000, worker: 'nonres', noInsurance: true, nonTaxable: 1_200_000 }).pit, 9_760_000);
  // Net → Gross vẫn tìm đúng.
  assert.equal(netToGross({ net: 40_000_000, worker: 'nonres', noInsurance: true }).gross, 50_000_000);
});

test('người lao động nước ngoài không tham gia bảo hiểm thất nghiệp (khoản 1 Điều 2, Điều 31 Luật Việc làm 74/2025/QH15, hiệu lực 01/01/2026); người Việt Nam không đổi', () => {
  const vn = grossToNet({ gross: 30_000_000 });
  const fo = grossToNet({ gross: 30_000_000, worker: 'foreign' });
  assert.equal(vn.bhtn, 300_000);
  assert.equal(vn.worker, 'vn');
  assert.equal(fo.bhtn, 0);
  assert.equal(fo.employer.bhtn, 0);
  assert.equal(fo.bhxh, vn.bhxh);
  assert.equal(fo.bhyt, vn.bhyt);
  assert.equal(fo.insurance, vn.insurance - 300_000);
  assert.ok(fo.pit > vn.pit); // ít bảo hiểm được trừ hơn nên thu nhập tính thuế cao hơn
  assert.equal(grossToNet({ gross: 30_000_000, worker: 'whatever' }).bhtn, 300_000);
  const none = grossToNet({ gross: 30_000_000, noInsurance: true });
  assert.equal(none.insurance, 0);
  assert.equal(none.employer.total, 0);
  assert.equal(calcSalary({ mode: 'gross', amount: 30_000_000, noInsurance: false, worker: '' }).net, vn.net);
});

test('lương dưới lương tối thiểu vùng bị đánh dấu (mức tối thiểu tháng áp dụng cho người làm đủ thời giờ: khoản 1 Điều 4 NĐ 399/2026/NĐ-CP, hiệu lực 01/01/2027; vùng I 5.310.000 theo NĐ 293/2025/NĐ-CP năm 2026)', () => {
  assert.equal(grossToNet({ gross: 5_000_000, region: 1, date: '2026-12' }).belowMinWage, true);
  assert.equal(grossToNet({ gross: 5_310_000, region: 1, date: '2026-12' }).belowMinWage, false);
  assert.equal(grossToNet({ gross: 5_310_000, region: 1, date: '2027-01' }).belowMinWage, true);
  assert.equal(grossToNet({ gross: 5_000_000, region: 3, date: '2027-01' }).belowMinWage, false);
  assert.equal(grossToNet({ gross: 0, region: 1 }).belowMinWage, false);
});

test('câu hỏi thường gặp của công cụ lương khớp số máy tính (giảm trừ 15,5 / 6,2 triệu: Điều 10 Luật 109/2025/QH15; biểu 5 bậc: Điều 9)', () => {
  const faq = getTool('salary').faq;
  assert.ok(Array.isArray(faq) && faq.length >= 5);
  for (const f of faq) for (const part of [f.q.vi, f.q.en, f.a.vi, f.a.en]) { assert.equal(typeof part, 'string'); assert.doesNotMatch(part, /<[a-z/]/i); }
  // Ngưỡng bắt đầu có thuế: 17,32 / 24,25 / 31,17 triệu.
  for (const [dep, lo, hi] of [[0, 17_318_000, 17_330_000], [1, 24_245_000, 24_260_000], [2, 31_170_000, 31_180_000]]) {
    assert.equal(grossToNet({ gross: lo, dependents: dep }).pit, 0);
    assert.ok(grossToNet({ gross: hi, dependents: dep }).pit > 0);
  }
  assert.match(faq[0].a.vi, /17,32 triệu/); assert.match(faq[0].a.vi, /24,25 triệu/); assert.match(faq[0].a.vi, /31,17 triệu/);
  // Ví dụ 20 / 30 / 50 triệu.
  for (const [g, ins, pit, net] of [[20e6, '2.100.000', '120.000', '17.780.000'], [30e6, '3.150.000', '635.000', '26.215.000'], [50e6, '5.250.000', '2.425.000', '42.325.000']]) {
    const r = grossToNet({ gross: g });
    const n = (x) => x.toLocaleString('vi-VN');
    assert.equal(n(r.insurance), ins); assert.equal(n(r.pit), pit); assert.equal(n(r.net), net);
    for (const s of [ins, pit, net]) { assert.ok(faq[1].a.vi.includes(s), s); assert.ok(faq[1].a.en.includes(s.replace(/\./g, ',')), s); }
  }
  // Biểu thuế trong câu trả lời khớp cấu hình.
  assert.deepEqual(TAX_CONFIG.taxBrackets.map((b) => [b.upTo, b.rate]), [[10e6, 0.05], [30e6, 0.1], [60e6, 0.2], [100e6, 0.3], [null, 0.35]]);
  assert.match(faq[2].a.vi, /đến 10 triệu đồng chịu thuế suất 5%; trên 10 đến 30 triệu 10%; trên 30 đến 60 triệu 20%; trên 60 đến 100 triệu 30%; trên 100 triệu 35%/);
});

test('lý do nghỉ việc → trợ cấp: Điều 34, 40, 46, 47 BLLĐ 45/2019/QH14 (hiệu lực 01/01/2021); điểm a khoản 1 Điều 38 Luật Việc làm 74/2025/QH15 (hiệu lực 01/01/2026)', () => {
  assert.deepEqual(TERMINATION_REASONS, ['end', 'restructure', 'unlawful', 'abandon', 'dismissed', 'pension']);
  // Tự ý bỏ việc ≥ 5 ngày, bị công ty chấm dứt HĐ (điểm e khoản 1 Điều 36 BLLĐ): không có trợ cấp thôi việc (khoản 1 Điều 46);
  // điểm a khoản 1 Điều 38 Luật Việc làm không nêu trường hợp này nên không khẳng định mất trợ cấp thất nghiệp.
  assert.deepEqual(terminationOutcome('abandon'), { reason: 'abandon', pay: 'none', unemployment: 'check' });
  assert.deepEqual(terminationOutcome('end'), { reason: 'end', pay: 'sev', unemployment: true });
  assert.deepEqual(terminationOutcome('restructure'), { reason: 'restructure', pay: 'loss', unemployment: true });
  assert.deepEqual(terminationOutcome('unlawful'), { reason: 'unlawful', pay: 'none', unemployment: false });
  assert.deepEqual(terminationOutcome('dismissed'), { reason: 'dismissed', pay: 'none', unemployment: true });
  assert.deepEqual(terminationOutcome('pension'), { reason: 'pension', pay: 'none', unemployment: false });
  assert.equal(terminationOutcome('???').pay, 'sev');
  // Mặc định của công cụ: 63 tháng, đóng BHTN cả quá trình → thôi việc 0, thất nghiệp 5 tháng × 6 triệu.
  assert.equal(severance(10e6, countedMonths(63, 63, 0), 63).amount, 0);
  const u = unemployment(10e6, 63, 1, '2026-12');
  assert.equal(u.duration, 5);
  assert.equal(u.total, 30_000_000);
  assert.equal(jobLoss(10e6, countedMonths(63, 0, 0), 63).amount, 55_000_000);
});

// ---- live-form.js: đường dẫn chia sẻ và số liệu đã nhớ ----
const field = (o) => ({ type: 'text', value: '', defaultValue: '', dataset: {}, ...o });
const fakeForm = () => ({ elements: [
  field({ name: 'mode', type: 'radio', value: 'annual', checked: true }),
  field({ name: 'mode', type: 'radio', value: 'bonus', checked: false }),
  field({ name: 'income', value: '240.000.000', defaultValue: '240.000.000', dataset: { money: '' } }),
  field({ name: 'ot', value: '', dataset: { money: '' } }),
  field({ name: 'deps', type: 'number', value: '2', defaultValue: '0' }),
  field({ name: 'early', type: 'checkbox', checked: false, defaultChecked: false }),
  field({ name: 'src', type: 'select-one', value: 'one', options: [{ value: 'one' }, { value: 'multi' }] }),
  field({ name: '', value: 'ignored' }),
  field({ name: 'file', type: 'file', value: 'c:/x' })
] });

test('live-form: serializeForm ghi số tiền dạng chữ số, bỏ ô trống, radio/checkbox theo lựa chọn', () => {
  const f = fakeForm();
  assert.equal(serializeForm(f).toString(), 'mode=annual&income=240000000&deps=2&src=one');
  f.elements[5].checked = true;
  f.elements[2].value = '';
  assert.equal(serializeForm(f).toString(), 'mode=annual&income=&deps=2&early=1&src=one');
});

test('live-form: applyParams chỉ nhận giá trị hợp lệ cho radio/select, định dạng lại số tiền, bỏ qua tham số lạ', () => {
  const f = fakeForm();
  assert.equal(applyParams(f, new URLSearchParams('utm_source=zalo&x=1')), false);
  assert.equal(applyParams(f, new URLSearchParams('mode=hack&src=%3Cscript%3E')), false);
  assert.equal(f.elements[0].checked, true);
  assert.equal(f.elements[6].value, 'one');
  assert.equal(applyParams(f, new URLSearchParams('mode=bonus&income=360000000&ot=abc&early=1&src=multi&deps=3')), true);
  assert.equal(f.elements[0].checked, false);
  assert.equal(f.elements[1].checked, true);
  assert.equal(f.elements[2].value.replace(/\D/g, ''), '360000000');
  assert.equal(f.elements[3].value, '');
  assert.equal(f.elements[4].value, '3');
  assert.equal(f.elements[5].checked, true);
  assert.equal(f.elements[6].value, 'multi');
  // Vòng lặp ghi → đọc giữ nguyên dữ liệu.
  const g = fakeForm();
  applyParams(g, serializeForm(f));
  assert.equal(serializeForm(g).toString(), serializeForm(f).toString());
});

// ---- Trang bài viết lương: cảnh báo dưới lương tối thiểu vùng ----
const rec = (params, lang = 'vi') => ({ tool: 'salary', lang, section: 'finance', slug: 'x', params });

test('trang "Lương Gross 5 triệu" vùng 1 ghi rõ thấp hơn lương tối thiểu vùng I 5.310.000 (NĐ 293/2025/NĐ-CP, 2026) và 5.700.000 (khoản 1 Điều 3 NĐ 399/2026/NĐ-CP, từ 01/01/2027)', () => {
  const c = buildRecordContent(rec({ mode: 'gross', amount: 5_000_000, dependents: 0, region: '1' }));
  const text = c.intro.join(' ');
  assert.match(text, /thấp hơn lương tối thiểu vùng I/);
  assert.ok(text.includes(fmtMoney(5_310_000, 'vi')));
  assert.ok(text.includes(fmtMoney(5_700_000, 'vi')));
  assert.ok(text.includes('NĐ 293/2025/NĐ-CP') && text.includes('NĐ 399/2026/NĐ-CP'));
  assert.match(text, /vùng III, IV/); // 2026: 5 triệu đạt mức vùng III (4.140.000), IV (3.700.000)
  assert.ok(c.table.some(([k]) => /Lương tối thiểu vùng IV/.test(k)));
  assert.ok(c.faq.some((f) => /thấp hơn lương tối thiểu vùng/.test(f.q) && !/<[a-z]/i.test(f.a)));
  const en = buildRecordContent(rec({ mode: 'gross', amount: 5_000_000, dependents: 0, region: '1' }, 'en'));
  assert.match(en.intro.join(' '), /below the region I minimum wage/);
});

test('trang lương từ mức tối thiểu trở lên không có cảnh báo; bảng có dòng theo số người phụ thuộc', () => {
  const c = buildRecordContent(rec({ mode: 'gross', amount: 15_000_000, dependents: 0, region: '1' }));
  assert.doesNotMatch(c.intro.join(' '), /thấp hơn lương tối thiểu/);
  assert.ok(!c.table.some(([k]) => /Lương tối thiểu vùng/.test(k)));
  const row = c.table.find(([k]) => k === 'Net nếu có 1 người phụ thuộc');
  assert.ok(row);
  assert.ok(row[1].includes(fmtMoney(grossToNet({ gross: 15_000_000, dependents: 1, date: '2027-01' }).net, 'vi')));
  // Trang Net → Gross 5 triệu: Gross 5.586.592 đạt mức 2026 (5.310.000) nhưng thấp hơn mức từ 2027 (5.700.000).
  const net = buildRecordContent(rec({ mode: 'net', amount: 5_000_000, dependents: 0, region: '1' }));
  const t = net.intro.join(' ');
  assert.ok(t.includes(fmtMoney(5_700_000, 'vi')));
  assert.ok(!t.includes(fmtMoney(5_310_000, 'vi')));
});
