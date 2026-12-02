import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { foreignToVnd, vndToForeign } from '../src/lib/fx-convert.js';

// Mẫu theo đúng cấu trúc feed Vietcombank: Buy = mua tiền mặt, Transfer = mua chuyển khoản, Sell = bán; "-" → null.
const KRW = { name: 'KOREAN WON', buy: 16.95, transfer: 18.83, sell: 20.43 };
const DKK = { name: 'DANISH KRONE', buy: null, transfer: 3724.35, sell: 3866.83 };

test('bán ngoại tệ: tiền mặt dùng giá mua tiền mặt, chuyển khoản dùng giá mua chuyển khoản (KRW chênh ~10%)', () => {
  const r = foreignToVnd(KRW, 1000000);
  assert.equal(Math.round(r.cash), 16950000);
  assert.equal(Math.round(r.transfer), 18830000);
  assert.equal(r.cashRate, 16.95);
  assert.equal(r.transferRate, 18.83);
  assert.ok(r.cash < r.transfer);
});

test('ngoại tệ không có giá mua tiền mặt: cash = null, không tự suy ra từ giá chuyển khoản', () => {
  const r = foreignToVnd(DKK, 100);
  assert.equal(r.cash, null);
  assert.equal(r.cashRate, null);
  assert.equal(Math.round(r.transfer), 372435);
});

test('mua ngoại tệ bằng VND dùng giá bán', () => {
  const r = vndToForeign(KRW, 20430000);
  assert.equal(Math.round(r.foreign), 1000000);
  assert.equal(r.sellRate, 20.43);
});

test('đầu vào hỏng: số âm, NaN, thiếu tỷ giá → null (không ra NaN/Infinity)', () => {
  assert.deepEqual(foreignToVnd(KRW, -1), { cash: null, transfer: null, cashRate: 16.95, transferRate: 18.83 });
  assert.equal(foreignToVnd(KRW, NaN).transfer, null);
  assert.deepEqual(foreignToVnd(undefined, 100), { cash: null, transfer: null, cashRate: null, transferRate: null });
  assert.deepEqual(vndToForeign({ sell: 0 }, 100), { foreign: null, sellRate: null });
  assert.equal(vndToForeign(KRW, 'abc').foreign, null);
  assert.equal(foreignToVnd(KRW, 0).cash, 0);
});

test('fx.json hiện tại: mọi ngoại tệ có giá chuyển khoản và giá bán; giá mua tiền mặt là số dương hoặc null', () => {
  const fx = JSON.parse(readFileSync(new URL('../src/data/fx.json', import.meta.url), 'utf8'));
  for (const [code, r] of Object.entries(fx.rates)) {
    assert.ok(r.transfer > 0 && r.sell > 0, code);
    assert.ok(r.buy === null || r.buy > 0, code);
    const c = foreignToVnd(r, 100);
    assert.equal(c.cash === null, r.buy === null, code);
  }
});

test('fetch-fx.mjs vẫn đọc đủ 3 cột Buy/Transfer/Sell của feed Vietcombank', () => {
  const src = readFileSync(new URL('../scripts/fetch-fx.mjs', import.meta.url), 'utf8');
  assert.match(src, /Buy="\(\[\^"\]\*\)" Transfer="\(\[\^"\]\*\)" Sell="\(\[\^"\]\*\)"/);
  assert.match(src, /buy: num\(buy\), transfer: t, sell: s/);
});

test('FxTool hiện cả hai giá mua, nói rõ khi không có giá tiền mặt, và lưu thông số lên URL', () => {
  const src = readFileSync(new URL('../src/components/tools/FxTool.astro', import.meta.url), 'utf8');
  assert.match(src, /foreignToVnd\(/);
  assert.match(src, /không niêm yết giá mua tiền mặt/);
  assert.match(src, /bindLiveForm\(/);
  assert.doesNotMatch(src, /x \* r\.transfer/);
});
