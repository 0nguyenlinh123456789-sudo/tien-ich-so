import test from 'node:test';
import assert from 'node:assert/strict';
import { electricBill, kwhFromBill, compareTariffs, ELECTRIC_TIERS, ELECTRIC_TIERS_2025, TOP_TIER } from '../src/lib/electric.js';

const sub = (k) => electricBill(k, 0.08).subtotal;
const oldSub = (k) => electricBill(k, 0.08, ELECTRIC_TIERS_2025).subtotal;

test('QĐ 2892/QĐ-BCT Phụ lục mục 4 (áp dụng 01/11/2026): 5 bậc sinh hoạt 1.901/2.289/2.894/3.456/3.844 đ', () => {
  assert.deepEqual(ELECTRIC_TIERS.map((t) => [t.from, t.to, t.price]), [[0, 100, 1901], [101, 200, 2289], [201, 400, 2894], [401, 700, 3456], [701, Infinity, 3844]]);
  assert.equal(TOP_TIER.from, 701);
  assert.equal(TOP_TIER.price, 3844);
});

test('QĐ 2892/QĐ-BCT: tiền chưa VAT tại ranh giới bậc 0, 100, 101, 700, 701 kWh', () => {
  assert.equal(sub(0), 0);
  assert.equal(sub(100), 100 * 1901);
  assert.equal(sub(101), 100 * 1901 + 2289);
  const to700 = 100 * 1901 + 100 * 2289 + 200 * 2894 + 300 * 3456;
  assert.equal(sub(700), to700);
  assert.equal(sub(701), to700 + 3844);
});

test('QĐ 2892/QĐ-BCT so với QĐ 1279/QĐ-BCT: bảng cũ/mới 100, 200, 300, 500, 1.000 kWh', () => {
  assert.deepEqual([100, 200, 300, 500, 1000].map(sub), [190100, 419000, 708400, 1343400, 3187800]);
  assert.deepEqual([100, 200, 300, 500, 1000].map(oldSub), [201700, 439700, 739500, 1420500, 3150500]);
});

test('QĐ 2892/QĐ-BCT: giảm nhiều nhất 77.900 đ ở 700 kWh (khớp thông cáo EVN); 902 kWh còn rẻ hơn, 903 kWh đắt hơn', () => {
  const d = (k) => sub(k) - oldSub(k);
  assert.equal(d(700), -77900);
  for (const k of [0, 50, 100, 250, 400, 650, 750, 900]) assert.ok(d(k) >= -77900);
  assert.equal(d(900), -1100);
  assert.ok(d(902) < 0);
  assert.ok(d(903) > 0);
  const c = compareTariffs(100, 0.08);
  assert.equal(Math.round(c.diff), Math.round((190100 - 201700) * 1.08));
  assert.ok(c.pct < 0);
  assert.equal(compareTariffs(0, 0.08).pct, 0);
});

test('VAT áp vào tổng', () => {
  const r = electricBill(100, 0.1);
  assert.equal(Math.round(r.total), Math.round(r.subtotal * 1.1));
  assert.equal(Math.round(electricBill(50, 0.08).total), 102654);
});

test('tính ngược từ hóa đơn (QĐ 2892/QĐ-BCT), kể cả bậc 5', () => {
  for (const k of [30, 120, 250, 450, 750, 1200]) {
    assert.ok(Math.abs(kwhFromBill(electricBill(k, 0.08).total, 0.08) - k) < 0.01);
    assert.ok(Math.abs(kwhFromBill(electricBill(k, 0.1).total, 0.1) - k) < 0.01);
  }
  assert.ok(kwhFromBill(0, 0.08) < 0.01);
});
