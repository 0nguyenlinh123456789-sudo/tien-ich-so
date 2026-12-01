import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { annualSettlement } = await import('../src/lib/pit-annual.js');

test('quyết toán năm: 240tr, bảo hiểm 25,2tr → thuế 1.440.000', () => {
  const r = annualSettlement({ totalTaxableIncome: 240_000_000, insurance: 25_200_000, dependentMonths: 0, withheld: 0 });
  assert.equal(r.tax, 1_440_000);
  assert.equal(r.exempt, 0);
  assert.equal(r.taxableIncome, 240_000_000);
});

// Khoản 8 Điều 4 Luật Thuế TNCN 109/2025/QH15 (tiền lương cá nhân cư trú: từ kỳ tính thuế 2026, khoản 2 Điều 29);
// Điều 26 NĐ 253/2026/NĐ-CP (hiệu lực 01/7/2026, áp dụng kỳ tính thuế 2026): miễn toàn bộ tiền làm thêm giờ, làm đêm
// trong giới hạn luật, không chỉ phần trả cao hơn.
test('quyết toán 2026: toàn bộ tiền làm thêm giờ trong giới hạn được trừ (k8 Đ4 Luật 109/2025/QH15, Đ26 NĐ 253/2026/NĐ-CP)', () => {
  // Lương 30tr × 12 + 200 giờ làm thêm ngày thường cả năm (30tr ÷ 26 ÷ 8 × 150% × 200).
  const salary = 360_000_000;
  const ot = Math.round(30_000_000 / 26 / 8 * 1.5 * 200);
  const ins = 12 * 3_150_000;
  const full = annualSettlement({ totalTaxableIncome: salary + ot, insurance: ins, dependentMonths: 12, withheld: 0, exemptOvertime: ot });
  const none = annualSettlement({ totalTaxableIncome: salary, insurance: ins, dependentMonths: 12, withheld: 0 });
  assert.equal(full.exemptOvertime, ot);
  assert.equal(full.taxableIncome, salary);
  assert.equal(full.assessable, none.assessable);
  assert.equal(full.tax, none.tax);
  assert.equal(full.tax, 3_090_000);
  // Cách cũ (chỉ trừ phần chênh lệch 50%) tính thừa thuế.
  const premiumOnly = annualSettlement({ totalTaxableIncome: salary + ot, insurance: ins, dependentMonths: 12, withheld: 0, exemptOvertime: Math.round(ot / 3) });
  assert.ok(premiumOnly.tax > full.tax);
});

test('quyết toán: tiền phép năm chưa nghỉ khi thôi việc được trừ (k3 Đ113 BLLĐ 2019; k2 Đ26 NĐ 253/2026/NĐ-CP); khoản miễn không vượt tổng thu nhập', () => {
  const r = annualSettlement({ totalTaxableIncome: 250_000_000, insurance: 25_200_000, dependentMonths: 0, withheld: 2_000_000, exemptLeave: 10_000_000 });
  assert.equal(r.exemptLeave, 10_000_000);
  assert.equal(r.tax, 1_440_000);
  assert.equal(r.diff, -560_000);
  const c = annualSettlement({ totalTaxableIncome: 50_000_000, insurance: 0, dependentMonths: 0, withheld: 0, exemptOvertime: 40_000_000, exemptLeave: 30_000_000 });
  assert.equal(c.exemptOvertime, 40_000_000);
  assert.equal(c.exemptLeave, 10_000_000);
  assert.equal(c.taxableIncome, 0);
  assert.equal(c.tax, 0);
  const neg = annualSettlement({ totalTaxableIncome: 240_000_000, insurance: 25_200_000, dependentMonths: 0, withheld: 0, exemptOvertime: -5, exemptLeave: NaN });
  assert.equal(neg.exempt, 0);
  assert.equal(neg.tax, 1_440_000);
});
