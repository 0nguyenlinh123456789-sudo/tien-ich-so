import test from 'node:test';
import assert from 'node:assert/strict';
import { registrationFee } from '../src/lib/registration-fee.js';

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
