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
