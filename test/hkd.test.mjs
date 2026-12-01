import test from 'node:test';
import assert from 'node:assert/strict';
import { hkdTax } from '../src/lib/hkd.js';

// Giảm 30% TNCN kỳ tính thuế 2026, 2027, doanh thu ≤ 10 tỷ: NQ 43/2026/QH16 Điều 1 khoản 1 (hiệu lực 24/8/2026);
// NĐ 398/2026/NĐ-CP Điều 2 (hiệu lực 29/10/2026), không phân biệt phương pháp tính thuế, kể cả cho thuê BĐS (Mẫu số 01).
test('NQ 43/2026/QH16 Đ1 k1 (hiệu lực 24/8/2026): HKD hàng hóa 2 tỷ năm 2026 → GTGT 20tr, TNCN 5tr giảm 30% còn 3,5tr, tổng 23,5tr', () => {
  const r = hkdTax(2_000_000_000, 'goods', 0, { year: 2026 });
  assert.equal(r.vat, 20_000_000);
  assert.equal(r.pitBefore, 5_000_000);
  assert.equal(r.pitCut, 1_500_000);
  assert.equal(r.pit, 3_500_000);
  assert.equal(r.total, 23_500_000);
});

test('NQ 43/2026/QH16 Đ1 k1 (hiệu lực 24/8/2026): dịch vụ 2 tỷ năm 2026 → tổng 114tr (TNCN 20tr giảm còn 14tr)', () => {
  const r = hkdTax(2_000_000_000, 'service', 0, { year: 2026 });
  assert.equal(r.pit, 14_000_000);
  assert.equal(r.total, 114_000_000);
  // So sánh 2 phương án vẫn dùng số trước giảm
  assert.equal(r.rateAmt, 20_000_000);
  assert.equal(r.lower, 'rate');
});

test('NĐ 398/2026/NĐ-CP Đ2 k2 (hiệu lực 29/10/2026): phương pháp thu nhập cũng được giảm – sản xuất 3,5 tỷ, chi phí 2,8 tỷ → TNCN 83,3tr', () => {
  const r = hkdTax(3_500_000_000, 'production', 2_800_000_000, { year: 2026 });
  assert.equal(r.mode, 'income');
  assert.equal(Math.round(r.pitBefore), 119_000_000);
  assert.equal(Math.round(r.pit), 83_300_000);
});

test('NĐ 398/2026/NĐ-CP Mẫu số 01 (hiệu lực 29/10/2026): cho thuê BĐS 2 tỷ năm 2027 → TNCN 50tr giảm còn 35tr', () => {
  const r = hkdTax(2_000_000_000, 'rent', 0, { year: 2027 });
  assert.equal(r.mode, 'rent');
  assert.equal(r.pit, 35_000_000);
});

test('NĐ 398/2026/NĐ-CP Đ2 k4 điểm c (hiệu lực 29/10/2026): doanh thu đúng 10 tỷ được giảm, trên 10 tỷ không được giảm', () => {
  const a = hkdTax(10_000_000_000, 'goods', 8_000_000_000, { year: 2026 });
  assert.equal(a.cutRate, 0.3);
  assert.equal(a.cutLost, false);
  const b = hkdTax(10_000_000_001, 'goods', 8_000_000_000, { year: 2026 });
  assert.equal(b.cutRate, 0);
  assert.equal(b.pitCut, 0);
  assert.equal(b.cutLost, true);
});

test('NQ 43/2026/QH16 Đ2 (hiệu lực 24/8/2026): chỉ áp dụng kỳ tính thuế 2026, 2027 – năm 2028 không giảm', () => {
  const r = hkdTax(2_000_000_000, 'goods', 0, { year: 2028 });
  assert.equal(r.pit, 5_000_000);
  assert.equal(r.cutLost, false);
});

test('HKD doanh thu 1 tỷ → miễn thuế', () => {
  const r = hkdTax(1_000_000_000, 'goods');
  assert.equal(r.exempt, true);
  assert.equal(r.total, 0);
});
