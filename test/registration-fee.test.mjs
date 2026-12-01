import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
// Dynamic import: registration-fee.js reads lương cơ sở from src/config/tax-vn.json (needs the JSON hook first).
const { registrationFee, vneidCut, VNEID_CUT_MAX } = await import('../src/lib/registration-fee.js');
const TAX = (await import('../src/config/tax-vn.json')).default;

// Phí biển số: Biểu mức thu mục I, Điều 5 TT 155/2025/TT-BTC (hiệu lực 01/01/2026).
test('TT 155/2025/TT-BTC Đ5 (từ 01/01/2026): xe máy 40tr, khu vực II → 800.000 + 105.000 = 905.000', () => {
  const r = registrationFee({ vehicle: 'moto', price: 40_000_000, region: '2' });
  assert.equal(r.plate, 105_000);
  assert.equal(r.total, 905_000);
});

test('TT 155/2025/TT-BTC Đ5 (từ 01/01/2026): xe máy khu vực I theo trị giá – 15tr 700k, 40tr 1,4tr, 90tr 2,8tr', () => {
  assert.equal(registrationFee({ vehicle: 'moto', price: 15_000_000, region: '1' }).plate, 700_000);
  assert.equal(registrationFee({ vehicle: 'moto', price: 40_000_000, region: '1' }).total, 2_200_000);
  assert.equal(registrationFee({ vehicle: 'moto', price: 90_000_000, region: '1' }).total, 4_600_000);
});

test('TT 155/2025/TT-BTC Đ5 (từ 01/01/2026): ô tô ≤ 9 chỗ 14.000.000 (KV I) / 140.000 (KV II)', () => {
  assert.equal(registrationFee({ vehicle: 'car9', price: 800_000_000, carRate: 0.12, region: '1' }).total, 110_000_000);
  assert.equal(registrationFee({ vehicle: 'car9', price: 600_000_000, carRate: 0.1, region: '2' }).total, 60_140_000);
});

test('TT 155/2025/TT-BTC Đ5 (từ 01/01/2026): pickup chở hàng khu vực I (nhóm ô tô khác 350.000), 1 tỷ, mức ô tô 12% → 72.350.000', () => {
  assert.equal(registrationFee({ vehicle: 'pickup', price: 1_000_000_000, carRate: 0.12, region: '1' }).total, 72_350_000);
  assert.equal(registrationFee({ vehicle: 'other', price: 1_000_000_000, region: '2' }).plate, 100_000);
});

test('ô tô điện: 0% đến hết 28/02/2027, từ 01/3/2027 hết miễn', () => {
  const a = registrationFee({ vehicle: 'ev', price: 1e9, carRate: 0.1, now: new Date(2027, 1, 28, 12) });
  assert.equal(a.rate, 0);
  assert.equal(a.evExpired, false);
  const b = registrationFee({ vehicle: 'ev', price: 1e9, carRate: 0.1, now: new Date(2027, 2, 1, 12) });
  assert.notEqual(b.rate, 0);
  assert.equal(b.evExpired, true);
});

// Giảm lệ phí trước bạ lần 2 trở đi, VNeID mức 2: Điều 1 khoản 1 điểm b, c TT 117/2026/TT-BTC (ngày 14/8/2026),
// hiệu lực 15/8/2026 đến hết 28/02/2027 (Điều 2 khoản 1); số giảm tối đa 5 lần lương cơ sở.
const DEC = new Date(2026, 11, 1, 12);

test('TT 117/2026/TT-BTC Đ1 k1 điểm c (15/8/2026–28/02/2027): xe máy cũ 40tr → 1% = 400.000, nếu đủ điều kiện giảm 100% còn 0', () => {
  const r = registrationFee({ vehicle: 'moto', price: 40_000_000, first: false, now: DEC });
  assert.equal(r.tax, 400_000);
  assert.equal(r.vneid.rate, 1);
  assert.equal(r.vneid.cut, 400_000);
  assert.equal(r.vneid.after, 0);
  // Tổng không tự trừ vì công cụ không kiểm tra được điều kiện
  assert.equal(r.total, 400_000);
});

test('TT 117/2026/TT-BTC Đ1 k1 điểm b (15/8/2026–28/02/2027): ô tô ≤ 9 chỗ cũ 1 tỷ → 2% = 20tr, giảm 50% còn 10tr', () => {
  const r = registrationFee({ vehicle: 'car9', price: 1_000_000_000, first: false, now: DEC });
  assert.equal(r.tax, 20_000_000);
  assert.equal(r.vneid.rate, 0.5);
  assert.equal(r.vneid.cut, 10_000_000);
  assert.equal(r.vneid.after, 10_000_000);
});

test('TT 117/2026/TT-BTC Đ1 k1 (15/8/2026–28/02/2027): số giảm tối đa 5 lần lương cơ sở – ô tô cũ 2 tỷ', () => {
  assert.equal(VNEID_CUT_MAX, 5 * TAX.baseSalary);
  const r = registrationFee({ vehicle: 'car9', price: 2_000_000_000, first: false, now: DEC });
  assert.equal(r.tax, 40_000_000);
  assert.equal(r.vneid.capped, true);
  assert.equal(r.vneid.cut, VNEID_CUT_MAX);
  assert.equal(r.vneid.after, 40_000_000 - VNEID_CUT_MAX);
  if (TAX.baseSalary === 2_530_000) assert.equal(r.vneid.after, 27_350_000); // NĐ 161/2026/NĐ-CP, từ 01/7/2026
});

test('TT 117/2026/TT-BTC Đ1 k1 điểm b (15/8/2026–28/02/2027): pick-up chở hàng, ô tô khác và đăng ký lần đầu không được giảm', () => {
  assert.equal(registrationFee({ vehicle: 'pickup', price: 1e9, first: false, now: DEC }).vneid.rate, 0);
  assert.equal(registrationFee({ vehicle: 'other', price: 1e9, first: false, now: DEC }).vneid.rate, 0);
  assert.equal(registrationFee({ vehicle: 'moto', price: 40_000_000, first: true, now: DEC }).vneid.rate, 0);
  assert.equal(registrationFee({ vehicle: 'car9', price: 1e9, first: true, now: DEC }).vneid.cut, 0);
});

test('TT 117/2026/TT-BTC Đ2 k1: chỉ từ 15/8/2026 đến hết 28/02/2027', () => {
  const at = (d) => vneidCut({ vehicle: 'moto', first: false, tax: 400_000, now: d }).rate;
  assert.equal(at(new Date(2026, 7, 14, 12)), 0);
  assert.equal(at(new Date(2026, 7, 15, 0, 0, 1)), 1);
  assert.equal(at(new Date(2027, 1, 28, 23, 0)), 1);
  assert.equal(at(new Date(2027, 2, 1, 0, 0, 1)), 0);
});
