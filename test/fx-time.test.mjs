import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseFxTime, formatFxTime } from '../src/lib/fx.js';

test('giờ feed Vietcombank "12/1/2026 6:55:24 PM" là giờ Việt Nam (UTC+7)', () => {
  const t = parseFxTime('12/1/2026 6:55:24 PM');
  assert.equal(t.ms, Date.UTC(2026, 11, 1, 11, 55, 24));
  assert.equal(formatFxTime('12/1/2026 6:55:24 PM'), '18:55 01/12/2026');
  assert.equal(formatFxTime('12/1/2026 6:55:24 PM', 'en'), '2026-12-01 18:55');
});

test('12 AM = 0 giờ, 12 PM = 12 giờ', () => {
  assert.equal(formatFxTime('1/5/2027 12:03:00 AM'), '00:03 05/01/2027');
  assert.equal(formatFxTime('1/5/2027 12:03:00 PM'), '12:03 05/01/2027');
});

test('dạng ISO dự phòng của fetch-fx.mjs được đổi sang giờ Việt Nam', () => {
  assert.equal(formatFxTime('2026-12-01T11:58:54.000Z'), '18:58 01/12/2026');
  assert.equal(formatFxTime('2026-12-31T20:00:00.000Z'), '03:00 01/01/2027');
});

test('chuỗi hỏng → null/rỗng (không hiện NaN)', () => {
  for (const s of ['', 'abc', undefined, null, '13/1/2026 1:00:00 PM', '2/31/2026 1:00:00 PM', '1/1/2026 0:10:00 AM', '2026-99-99T00:00:00Z']) {
    assert.equal(parseFxTime(s), null, String(s));
    assert.equal(formatFxTime(s), '');
  }
});

test('fx.json hiện tại có giờ cập nhật đọc được', () => {
  const fx = JSON.parse(readFileSync(new URL('../src/data/fx.json', import.meta.url), 'utf8'));
  assert.ok(parseFxTime(fx.updated), `updated="${fx.updated}"`);
});

test('FxTool không còn gọi API ngoài (CSP chặn) hay tự chế tỷ giá', () => {
  const src = readFileSync(new URL('../src/components/tools/FxTool.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /er-api|fetch\(|Tỷ giá trực tiếp|Live Real-Time|0\.996/i);
  assert.match(src, /cập nhật lúc/);
});
