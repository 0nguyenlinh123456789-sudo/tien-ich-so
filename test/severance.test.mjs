import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { severance, unemployment, jobLoss, countedMonths } = await import('../src/lib/severance.js');

// Khoản 2 Điều 8 NĐ 145/2020/NĐ-CP (hiệu lực 01/02/2021): đủ 12 tháng làm việc thường xuyên mà thời gian tính trợ cấp
// (khoản 3) ít hơn 24 tháng → trợ cấp mất việc làm ít nhất 02 tháng tiền lương.
test('trợ cấp mất việc làm – khoản 2 Điều 8 NĐ 145/2020/NĐ-CP: 63 tháng làm việc, đóng BHTN toàn bộ (thời gian tính 0) → vẫn 2 tháng lương = 20.000.000', () => {
  const r = jobLoss(10_000_000, countedMonths(63, 63, 0), 63);
  assert.equal(r.eligible, true);
  assert.equal(r.years, 0);
  assert.equal(r.amount, 20_000_000);
  assert.equal(r.floored, true);
});

test('trợ cấp mất việc làm – Điều 47 BLLĐ 2019 + khoản 2 Điều 8 NĐ 145/2020/NĐ-CP: sàn 2 tháng khi thời gian tính dưới 24 tháng, trên đó 1 tháng lương mỗi năm', () => {
  assert.equal(jobLoss(10_000_000, 6, 30).amount, 20_000_000); // 0,5 năm → sàn
  assert.equal(jobLoss(10_000_000, 18, 30).amount, 20_000_000); // 1,5 năm → sàn
  assert.equal(jobLoss(10_000_000, 18, 30).floored, true);
  assert.equal(jobLoss(10_000_000, 24, 30).amount, 20_000_000); // đúng 2 năm
  assert.equal(jobLoss(10_000_000, 24, 30).floored, false);
  assert.equal(jobLoss(10_000_000, 63, 63).amount, 55_000_000); // 5,5 năm
});

test('trợ cấp mất việc làm – Điều 47 BLLĐ 2019, khoản 2 Điều 8 NĐ 145/2020/NĐ-CP: chưa đủ 12 tháng làm việc thường xuyên → không có, kể cả mức sàn', () => {
  const r = jobLoss(10_000_000, 11, 11);
  assert.equal(r.eligible, false);
  assert.equal(r.amount, 0);
  assert.equal(jobLoss(10_000_000, 0, 11).amount, 0);
});

test('trợ cấp thôi việc: 63 tháng, lương 10tr → 27.500.000', () => {
  assert.equal(severance(10_000_000, 63).amount, 27_500_000);
});

test('trợ cấp thôi việc: dưới 12 tháng → 0', () => {
  const r = severance(10_000_000, 11);
  assert.equal(r.eligible, false);
  assert.equal(r.amount, 0);
});

test('thất nghiệp: 48 tháng → 4 tháng; trần vùng I 26.550.000 (NĐ 293/2025/NĐ-CP, tháng cuối đóng BHTN 12/2026)', () => {
  assert.equal(unemployment(10_000_000, 48, 1, '2026-12').duration, 4);
  const r = unemployment(100_000_000, 48, 1, '2026-12');
  assert.equal(r.cap, 26_550_000);
  assert.equal(r.monthly, 26_550_000);
  assert.equal(r.capped, true);
  assert.equal(r.period.source, 'NĐ 293/2025/NĐ-CP');
});

// Khoản 1 Điều 39 Luật Việc làm 74/2025/QH15: trần = 5 × lương tối thiểu vùng áp dụng tại tháng cuối cùng đóng BHTN.
test('thất nghiệp: NĐ 399/2026/NĐ-CP khoản 1 Điều 3, hiệu lực 01/01/2027 – trần vùng I 28.500.000, vùng IV 20.200.000', () => {
  const r1 = unemployment(50_000_000, 144, 1, '2027-01');
  assert.equal(r1.minWage, 5_700_000);
  assert.equal(r1.cap, 28_500_000);
  assert.equal(r1.monthly, 28_500_000);
  assert.equal(r1.total, 342_000_000);
  assert.equal(r1.period.source, 'NĐ 399/2026/NĐ-CP');
  assert.equal(unemployment(50_000_000, 144, 2, '2027-01').cap, 25_400_000);
  assert.equal(unemployment(50_000_000, 144, 3, '2027-01').cap, 22_250_000);
  assert.equal(unemployment(50_000_000, 144, 4, '2027-01').cap, 20_200_000);
});

test('thất nghiệp: cùng lương 50tr, tháng cuối đóng 12/2026 (NĐ 293/2025) vs 01/2027 (NĐ 399/2026)', () => {
  const old = unemployment(50_000_000, 144, 1, new Date(2026, 11, 31));
  const neu = unemployment(50_000_000, 144, 1, new Date(2027, 0, 1));
  assert.equal(old.monthly, 26_550_000);
  assert.equal(old.total, 318_600_000);
  assert.equal(neu.monthly, 28_500_000);
  assert.equal(unemployment(50_000_000, 144, 4, '2026-06').cap, 18_500_000);
  // Dưới trần thì kỳ nào cũng là 60% lương.
  assert.equal(unemployment(10_000_000, 48, 1, '2026-06').monthly, unemployment(10_000_000, 48, 1, '2027-06').monthly);
});
