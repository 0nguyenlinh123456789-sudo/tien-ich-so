import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { roundYears, pensionRate, pension, lumpSum, maternity, paternity, secondChildRule, INSURANCE_CAP, BASE_SALARY } = await import('../src/lib/bhxh.js');

test('roundYears: lẻ 1-6 tháng = 0,5 năm; 7-11 tháng = 1 năm', () => {
  assert.equal(roundYears(10, 0), 10);
  assert.equal(roundYears(10, 1), 10.5);
  assert.equal(roundYears(10, 6), 10.5);
  assert.equal(roundYears(10, 7), 11);
});

test('pensionRate: nữ 15 năm 45%, nam 20 năm 45%, tối đa 75%', () => {
  assert.equal(pensionRate('f', 15), 45);
  assert.equal(pensionRate('m', 20), 45);
  assert.equal(pensionRate('m', 15), 40);
  assert.equal(pensionRate('f', 40), 75);
  assert.equal(pensionRate('m', 45), 75);
  assert.equal(pensionRate('f', 14), 0);
});

test('Luật BHXH 41/2024/QH15 Điều 70 k3 điểm a (hiệu lực 01/7/2025): tháng lẻ trước 2014 chuyển sang giai đoạn từ 2014', () => {
  const avg = 10_000_000;
  // 3 năm 3 tháng trước 2014 + 4 năm 3 tháng từ 2014: 3 × 1,5 + 4,5 × 2 = 13,5 tháng.
  let r = lumpSum({ avg, yBefore: 3, mBefore: 3, yAfter: 4, mAfter: 3 });
  assert.equal(r.before, 3); assert.equal(r.carried, 3); assert.equal(r.after, 4.5);
  assert.equal(r.months, 13.5); assert.equal(r.amount, 135_000_000);
  // 3n3t + 4n5t: giai đoạn sau thành 4 năm 8 tháng = 5 năm → 4,5 + 10 = 14,5 tháng.
  r = lumpSum({ avg, yBefore: 3, mBefore: 3, yAfter: 4, mAfter: 5 });
  assert.equal(r.months, 14.5); assert.equal(r.amount, 145_000_000);
  // 5n8t + 8n2t: 5 × 1,5 + 9 × 2 = 25,5 tháng.
  r = lumpSum({ avg, yBefore: 5, mBefore: 8, yAfter: 8, mAfter: 2 });
  assert.equal(r.months, 25.5); assert.equal(r.amount, 255_000_000);
});

test('Luật BHXH 41/2024/QH15 Điều 70 k3: chỉ đóng trước 2014 hoặc chỉ từ 2014 thì làm tròn bình thường; dưới 1 năm tối đa 2 tháng', () => {
  const avg = 10_000_000;
  let r = lumpSum({ avg, yBefore: 5, mBefore: 8 });
  assert.equal(r.before, 6); assert.equal(r.carried, 0); assert.equal(r.months, 9);
  r = lumpSum({ avg, yAfter: 1 });
  assert.equal(r.months, 2); assert.equal(r.amount, 20_000_000);
  r = lumpSum({ avg, yAfter: 5, mAfter: 7 });
  assert.equal(r.after, 6); assert.equal(r.months, 12);
  r = lumpSum({ avg, mAfter: 11 });
  assert.equal(r.short, true); assert.equal(r.amount, 20_000_000);
});

test('Luật Dân số 113/2025/QH15 Điều 29 k1 + NĐ 168/2026/NĐ-CP Điều 2 k1 (hiệu lực 01/7/2026): mẹ sinh con thứ hai nghỉ 7 tháng', () => {
  const avg = 10_000_000;
  // Con đầu: 6 tháng; mặc định (seo-content gọi maternity({avg})) vẫn là con đầu.
  assert.equal(maternity({ avg }).months, 6);
  assert.equal(maternity({ avg }).total, 6 * avg + 2 * BASE_SALARY);
  // Mẹ đang có 1 con đẻ còn sống, sinh từ 01/7/2026 hoặc chưa sinh (bỏ trống ngày): 7 tháng.
  const r = maternity({ avg, livingChildren: 1 });
  assert.equal(r.months, 7); assert.equal(r.secondChild, true);
  assert.equal(r.total, 7 * avg + 2 * BASE_SALARY);
  assert.equal(maternity({ avg, livingChildren: 1, birthDate: '2026-07-01' }).months, 7);
  // Sinh trước ngày luật có hiệu lực: vẫn 6 tháng.
  assert.equal(maternity({ avg, livingChildren: 1, birthDate: '2026-06-30' }).months, 6);
  // Đã có 2 con đẻ còn sống (sinh con thứ ba): 6 tháng.
  assert.equal(maternity({ avg, livingChildren: 2 }).months, 6);
  // Sinh đôi lần đầu: 6 + 1 tháng; sinh ba lần đầu: 6 + 2.
  assert.equal(maternity({ avg, children: 2 }).months, 7);
  assert.equal(maternity({ avg, children: 3 }).months, 8);
});

test('Luật Dân số 113/2025/QH15 Điều 29 k1 (khoản 1 Điều 139 BLLĐ, hiệu lực 01/7/2026): sinh con thứ hai mà sinh đôi được 8 tháng, sinh ba 9 tháng (Bộ Nội vụ trả lời, lsvn.vn 11/9/2026)', () => {
  const avg = 10_000_000;
  const t = maternity({ avg, children: 2, livingChildren: 1 });
  assert.equal(t.months, 8); assert.equal(t.secondChild, true);
  assert.equal(t.lump, 4 * BASE_SALARY);
  assert.equal(t.total, 90_120_000);
  assert.equal('unsettled' in t, false);
  assert.equal(maternity({ avg, children: 3, livingChildren: 1 }).months, 9);
  // Sinh đôi trước 01/7/2026 khi đang có 1 con: chưa áp dụng mức con thứ hai, vẫn 6 + 1.
  assert.equal(maternity({ avg, children: 2, livingChildren: 1, birthDate: '2026-06-30' }).months, 7);
  // Đã có 2 con đẻ còn sống mà sinh đôi: 6 + 1.
  assert.equal(maternity({ avg, children: 2, livingChildren: 2 }).months, 7);
});

test('secondChildRule: ngày sinh trống = sinh từ 01/7/2026 (Luật 113/2025/QH15 Điều 30 k1)', () => {
  assert.equal(secondChildRule(1, ''), true);
  assert.equal(secondChildRule(1), true);
  assert.equal(secondChildRule('1', '2026-12-01'), true);
  assert.equal(secondChildRule(1, '2026-06-30'), false);
  assert.equal(secondChildRule(0, ''), false);
});

test('Luật BHXH 41/2024/QH15 Điều 53 k2 (điểm c sửa bởi Luật 113/2025/QH15 Điều 29 k2, hiệu lực 01/7/2026): ngày nghỉ của bố', () => {
  const avg = 24_000_000;
  assert.equal(paternity({ avg }).days, 5);
  assert.equal(paternity({ avg }).amount, 5_000_000);
  assert.equal(paternity({ avg, kind: 'c' }).days, 7);
  assert.equal(paternity({ avg, kind: 'preterm' }).days, 7);
  // Vợ sinh con thứ hai: 10 ngày, kể cả sinh mổ (điểm c cao hơn điểm b).
  assert.equal(paternity({ avg, livingChildren: 1 }).days, 10);
  assert.equal(paternity({ avg, kind: 'c', livingChildren: 1 }).days, 10);
  assert.equal(paternity({ avg, livingChildren: 1, birthDate: '2026-06-30' }).days, 5);
  // Sinh đôi 10 ngày, sinh ba 13; sinh đôi phải mổ 14 ngày, sinh ba phải mổ 17 (điểm d).
  assert.equal(paternity({ avg, children: 2 }).days, 10);
  assert.equal(paternity({ avg, children: 3 }).days, 13);
  assert.equal(paternity({ avg, children: 2, kind: 'c' }).days, 14);
  assert.equal(paternity({ avg, children: 3, kind: 'c' }).days, 17);
  // Sinh đôi dưới 32 tuần nhưng không mổ: điểm d không áp dụng.
  assert.equal(paternity({ avg, children: 2, kind: 'preterm' }).days, 10);
});

test('Luật BHXH 41/2024/QH15 Điều 141 k11, k13 (hiệu lực 01/7/2025): lương hưu thấp nhất bằng mức tham chiếu khi đã tham gia trước 1/7/2025 và có đủ 20 năm đóng bắt buộc', () => {
  assert.equal(BASE_SALARY, 2_530_000);
  let r = pension({ sex: 'm', years: 20, avg: 5_000_000 });
  assert.equal(r.rate, 45); assert.equal(r.floored, true); assert.equal(r.monthly, BASE_SALARY);
  // Tham gia từ 01/7/2025 trở đi: không có mức sàn này.
  r = pension({ sex: 'm', years: 20, avg: 5_000_000, joinedBefore2025: false });
  assert.equal(r.monthly, 2_250_000); assert.equal(r.floored, false);
  // 19 năm 7 tháng: làm tròn tỷ lệ theo 20 năm nhưng chưa "đủ 20 năm" nên không nâng.
  r = pension({ sex: 'm', years: 19, months: 7, avg: 5_000_000 });
  assert.equal(r.floored, false); assert.equal(r.monthly, 2_250_000);
  // Đã cao hơn mức sàn: giữ nguyên.
  r = pension({ sex: 'f', years: 25, avg: 10_000_000 });
  assert.equal(r.rate, 65); assert.equal(r.floored, false); assert.equal(r.monthly, 6_500_000);
});

test('Luật BHXH 41/2024/QH15 Điều 31 k1 điểm đ: trần lương đóng BHXH = 20 × mức tham chiếu = 50.600.000 từ 01/7/2026', () => {
  assert.equal(INSURANCE_CAP, 50_600_000);
});

const W2 = await import('../src/lib/bhxh.js');

test('Luật BHXH 41/2024/QH15 Điều 58 k4 + Điều 141 k13 (hiệu lực 01/7/2025): trợ cấp một lần tính theo mức tham chiếu của tháng sinh; NĐ 73/2024/NĐ-CP Điều 3 k2: 2.340.000 từ 01/7/2024', () => {
  assert.equal(W2.referenceLevelAt('2026-06-30'), 2_340_000);
  assert.equal(W2.referenceLevelAt('2024-07-01'), 2_340_000);
  assert.equal(W2.referenceLevelAt('2026-07-01'), BASE_SALARY);
  assert.equal(W2.referenceLevelAt(''), BASE_SALARY);
  assert.equal(W2.referenceLevelAt('2024-06-30'), null); // chưa hỗ trợ giai đoạn trước
  const avg = 10_000_000;
  assert.equal(maternity({ avg, birthDate: '2026-06-30' }).lump, 4_680_000);
  assert.equal(maternity({ avg, birthDate: '2026-06-30' }).total, 6 * avg + 4_680_000);
  assert.equal(maternity({ avg, birthDate: '2026-07-01' }).lump, 5_060_000);
  assert.equal(maternity({ avg, children: 2, birthDate: '2025-12-01' }).lump, 9_360_000);
  assert.equal(maternity({ avg, birthDate: '2026-07-01' }).applies, true);
});

test('sinh trước 01/7/2024 (chưa có mức tham chiếu trong REFERENCE_LEVELS): không lấy mức hiện hành thay thế – applies:false, lump/total = null', () => {
  const avg = 10_000_000;
  const r = maternity({ avg, birthDate: '2024-06-30' });
  assert.equal(r.applies, false);
  assert.equal(r.ref, null);
  assert.equal(r.lump, null);
  assert.equal(r.total, null);
  assert.equal(r.months, 6); // thời gian nghỉ không phụ thuộc mức tham chiếu
  assert.deepEqual(W2.fatherLumpSum({ children: 2, birthDate: '2023-01-15' }), { children: 2, ref: null, applies: false, lump: null });
  // Ngay từ 01/7/2024 thì có số.
  assert.equal(W2.fatherLumpSum({ children: 2, birthDate: '2024-07-01' }).lump, 9_360_000);
});

test('Luật BHXH 41/2024/QH15 Điều 58 k1 đoạn 2, k4 (hiệu lực 01/7/2025): chỉ bố đóng BHXH, bố nhận trợ cấp một lần 2 × mức tham chiếu mỗi con', () => {
  assert.deepEqual(W2.fatherLumpSum({ children: 1 }), { children: 1, ref: 2_530_000, applies: true, lump: 5_060_000 });
  assert.equal(W2.fatherLumpSum({ children: 2 }).lump, 10_120_000);
  assert.equal(W2.fatherLumpSum({ children: 1, birthDate: '2026-03-10' }).lump, 4_680_000);
  assert.equal(W2.fatherLumpSum().lump, 5_060_000);
});

test('Luật BHXH 41/2024/QH15 Điều 94 k1, Điều 95 k1 (hiệu lực 01/7/2025): BHXH tự nguyện, trợ cấp thai sản 2.000.000 đồng mỗi con', () => {
  assert.equal(W2.VOLUNTARY_MATERNITY, 2_000_000);
  assert.deepEqual(W2.voluntaryMaternity({ children: 1 }), { children: 1, applies: true, amount: 2_000_000 });
  assert.equal(W2.voluntaryMaternity({ children: 3 }).amount, 6_000_000);
  assert.equal(W2.voluntaryMaternity({ children: 1, birthDate: '2025-07-01' }).amount, 2_000_000);
  // Sinh trước ngày luật có hiệu lực: chưa có chế độ này.
  assert.deepEqual(W2.voluntaryMaternity({ children: 1, birthDate: '2025-06-30' }), { children: 1, applies: false, amount: 0 });
});

test('BLLĐ 45/2019/QH14 Điều 139 k1, k4 (k1 sửa bởi Luật Dân số 113/2025/QH15 Điều 29 k1, hiệu lực 01/7/2026): nghỉ trước sinh tối đa 2 tháng, đi làm lại sau ít nhất 4 tháng', () => {
  assert.equal(W2.addMonthsYmd('2027-06-10', 6), '2027-12-10');
  assert.equal(W2.addMonthsYmd('2026-08-31', 6), '2027-02-28');
  assert.equal(W2.addMonthsYmd('2027-01-15', -2), '2026-11-15');
  assert.equal(W2.addMonthsYmd('x', 1), '');
  assert.deepEqual(W2.leavePlan({ birthDate: '2027-06-10', months: 6 }), {
    earliestStart: '2027-04-10', returnIfFromBirth: '2027-12-10', returnIfEarliest: '2027-10-10', earliestReturn: '2027-10-10'
  });
  assert.equal(W2.leavePlan({ birthDate: '2027-06-10', months: 7 }).returnIfFromBirth, '2028-01-10');
  assert.equal(W2.leavePlan({ birthDate: '', months: 6 }), null);
});

test('Thông tư 12/2025/TT-BNV Điều 8 k2 (hiệu lực 01/7/2025): 12 tháng liền kề trước khi sinh; sinh trước ngày 15 không tính tháng sinh', () => {
  // Sinh 10/12/2026: xét 12/2025 – 11/2026.
  assert.deepEqual(W2.maternityWindow('2026-12-10'), { birthMonthCounts: false, from: { y: 2025, m: 12 }, to: { y: 2026, m: 11 }, alt: null });
  assert.equal(W2.maternityWindow('2026-12-14').birthMonthCounts, false);
  // Sinh 15/12/2026 và tháng 12 có đóng: xét 01/2026 – 12/2026; nếu tháng 12 không đóng thì như sinh trước ngày 15.
  assert.deepEqual(W2.maternityWindow('2026-12-15'), {
    birthMonthCounts: true, from: { y: 2026, m: 1 }, to: { y: 2026, m: 12 },
    alt: { from: { y: 2025, m: 12 }, to: { y: 2026, m: 11 } }
  });
  // Qua năm: sinh 05/01/2027 xét 01/2026 – 12/2026.
  assert.deepEqual(W2.maternityWindow('2027-01-05').from, { y: 2026, m: 1 });
  assert.deepEqual(W2.maternityWindow('2027-01-05').to, { y: 2026, m: 12 });
  assert.equal(W2.maternityWindow(''), null);
});

test('Luật BHXH 41/2024/QH15 Điều 70 k3: số năm "từ 2014" không vượt quá số năm đã trôi qua từ 01/2014, phần còn lại tính 1,5 tháng/năm', () => {
  const now = new Date(2026, 11, 2); // 01/2014 – 12/2026 = 156 tháng = 13 năm
  assert.deepEqual(W2.splitYearsAt2014(5, now), { yAfter: 5, yBefore: 0, maxAfter: 13 });
  assert.deepEqual(W2.splitYearsAt2014(13, now), { yAfter: 13, yBefore: 0, maxAfter: 13 });
  assert.deepEqual(W2.splitYearsAt2014(15, now), { yAfter: 13, yBefore: 2, maxAfter: 13 });
  assert.deepEqual(W2.splitYearsAt2014(20, now), { yAfter: 13, yBefore: 7, maxAfter: 13 });
  assert.equal(W2.splitYearsAt2014(13, new Date(2026, 10, 30)).maxAfter, 12); // 11/2026: mới 155 tháng
  const s = W2.splitYearsAt2014(15, now);
  const r = lumpSum({ avg: 5_000_000, yBefore: s.yBefore, yAfter: s.yAfter });
  assert.equal(r.months, 29); assert.equal(r.amount, 145_000_000); // 13 × 2 + 2 × 1,5
});

test('Luật BHXH 41/2024/QH15 Điều 66 k3 (hiệu lực 01/7/2025): nghỉ hưu trước tuổi mỗi năm giảm 2%; lẻ dưới 6 tháng không giảm, từ đủ 6 tháng giảm 1%', () => {
  assert.equal(W2.earlyRetirementCut(0, 0), 0);
  assert.equal(W2.earlyRetirementCut(0, 5), 0);
  assert.equal(W2.earlyRetirementCut(0, 6), 1);
  assert.equal(W2.earlyRetirementCut(1, 0), 2);
  assert.equal(W2.earlyRetirementCut(2, 5), 4);
  assert.equal(W2.earlyRetirementCut(2, 6), 5);
  assert.equal(W2.earlyRetirementCut(5, 0), 10);
  // Nữ 25 năm đóng: 65%; nghỉ trước tuổi 3 năm còn 59%.
  let r = pension({ sex: 'f', years: 25, avg: 10_000_000, earlyYears: 3 });
  assert.equal(r.fullRate, 65); assert.equal(r.cut, 6); assert.equal(r.rate, 59); assert.equal(r.monthly, 5_900_000);
  // Điều 65 k1: cần đủ 20 năm đóng BHXH bắt buộc; chưa đủ thì không áp dụng nghỉ hưu trước tuổi.
  r = pension({ sex: 'f', years: 18, avg: 10_000_000, earlyYears: 3 });
  assert.equal(r.earlyIneligible, true); assert.equal(r.cut, 0); assert.equal(r.rate, 51);
  // Không nhập nghỉ sớm: như cũ.
  r = pension({ sex: 'm', years: 20, avg: 10_000_000 });
  assert.equal(r.rate, 45); assert.equal(r.cut, 0); assert.equal(r.earlyIneligible, false);
});

test('Luật BHXH 41/2024/QH15 Điều 64 k1 (hiệu lực 01/7/2025): "đủ 15 năm" tính theo tháng thực đóng, 14 năm 7 tháng chưa đủ điều kiện', () => {
  let r = pension({ sex: 'f', years: 14, months: 7, avg: 10_000_000 });
  assert.equal(r.fullRate, 0); assert.equal(r.rate, 0); assert.equal(r.shortMonths, 5);
  r = pension({ sex: 'f', years: 15, avg: 10_000_000 });
  assert.equal(r.rate, 45); assert.equal(r.shortMonths, 0);
  assert.equal(pension({ sex: 'm', years: 10, avg: 10_000_000 }).shortMonths, 60);
});
