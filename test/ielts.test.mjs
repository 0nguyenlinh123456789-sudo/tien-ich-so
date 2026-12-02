import test from 'node:test';
import assert from 'node:assert/strict';
import { RAW_TABLES, rawRows, rawToBand, parseBand, roundOverall, overallBand, needForOverall } from '../src/lib/ielts.js';

const band = (kind, raw) => rawToBand(kind, raw)?.band;

test('ielts.org (IELTS scoring in detail, đọc 02/12/2026): mốc trung bình Listening 16→5, 23→6, 30→7, 35→8', () => {
  assert.deepEqual([16, 23, 30, 35].map((n) => band('listening', n)), [5, 6, 7, 8]);
});

test('ielts.org: Academic Reading 15→5, 23→6, 30→7, 35→8; General Training Reading 15→4, 23→5, 30→6, 35→7', () => {
  assert.deepEqual([15, 23, 30, 35].map((n) => band('academic', n)), [5, 6, 7, 8]);
  assert.deepEqual([15, 23, 30, 35].map((n) => band('general', n)), [4, 5, 6, 7]);
});

test('IDP IELTS (ielts.idp.com, đọc 02/12/2026): bảng quy đổi đầy đủ theo khoảng số câu đúng', () => {
  const rows = (kind) => rawRows(kind).map((r) => `${r.from}-${r.to}:${r.band}`).join(' ');
  assert.equal(rows('listening'), '39-40:9 37-38:8.5 35-36:8 32-34:7.5 30-31:7 26-29:6.5 23-25:6 18-22:5.5 16-17:5 13-15:4.5 11-12:4');
  assert.equal(rows('academic'), '39-40:9 37-38:8.5 35-36:8 33-34:7.5 30-32:7 27-29:6.5 23-26:6 19-22:5.5 15-18:5 13-14:4.5 10-12:4 8-9:3.5 6-7:3 4-5:2.5');
  assert.equal(rows('general'), '40-40:9 39-39:8.5 37-38:8 36-36:7.5 34-35:7 32-33:6.5 30-31:6 27-29:5.5 23-26:5 19-22:4.5 15-18:4 12-14:3.5 9-11:3');
  // Mọi số câu trong khoảng công bố đều có đúng một band; band giảm dần, bước 0,5.
  for (const kind of Object.keys(RAW_TABLES)) {
    const t = RAW_TABLES[kind];
    for (let i = 1; i < t.length; i++) { assert.ok(t[i][0] < t[i - 1][0]); assert.equal(t[i - 1][1] - t[i][1], 0.5); }
    for (let n = t[t.length - 1][0]; n <= 40; n++) assert.ok(Number.isFinite(band(kind, n)), `${kind} ${n}`);
  }
});

test('Số câu đúng ngoài bảng công bố hoặc sai định dạng: không bịa band', () => {
  assert.deepEqual(rawToBand('listening', 10), { band: null, min: 11 });
  assert.deepEqual(rawToBand('academic', 3), { band: null, min: 4 });
  assert.deepEqual(rawToBand('general', 0), { band: null, min: 9 });
  assert.equal(rawToBand('listening', 41), null);
  assert.equal(rawToBand('listening', -1), null);
  assert.equal(rawToBand('listening', '30.5'), null);
  assert.equal(rawToBand('listening', ''), null);
  assert.equal(rawToBand('writing', 30), null);
  assert.equal(band('listening', ' 30 '), 7);
  assert.equal(band('general', '40'), 9);
});

test('ielts.org: overall = trung bình 4 kỹ năng, làm tròn đến nửa band gần nhất (.25 lên .5, .75 lên band nguyên) – 3 ví dụ của trang', () => {
  assert.deepEqual(overallBand([6.5, 6.5, 5, 7]), { sum: 25, avg: 6.25, overall: 6.5 });
  assert.deepEqual(overallBand([4, 3.5, 4, 4]), { sum: 15.5, avg: 3.875, overall: 4 });
  assert.deepEqual(overallBand([6.5, 6.5, 5.5, 6]), { sum: 24.5, avg: 6.125, overall: 6 });
  assert.equal(roundOverall(6.75), 7);
  assert.equal(roundOverall(6.625), 6.5);
  assert.equal(roundOverall(6.375), 6.5);
  assert.equal(roundOverall(8.875), 9);
  assert.equal(overallBand([9, 9, 9, 9]).overall, 9);
  assert.equal(overallBand([0, 0, 0, 0]).overall, 0);
});

test('Band từng kỹ năng chỉ nhận 0–9, bước 0,5 (6.3 không hợp lệ)', () => {
  assert.equal(parseBand('6.5'), 6.5);
  assert.equal(parseBand('6,5'), 6.5);
  assert.equal(parseBand('7'), 7);
  for (const bad of ['6.3', '9.5', '10', '-1', '', 'abc', '6.55']) assert.ok(Number.isNaN(parseBand(bad)), bad);
  assert.equal(overallBand([6.3, 7, 6, 6.5]), null);
  assert.equal(overallBand([7, 6, 6.5]), null);
});

test('needForOverall: tổng band cần tăng thêm để lên mức overall mục tiêu', () => {
  assert.equal(needForOverall(26, 7), 1); // tổng 26 (6,5) → cần 27
  assert.equal(needForOverall(25, 6.5), 0);
  assert.equal(needForOverall(24.5, 6.5), 0.5);
  assert.equal(needForOverall(34, 9), 1); // overall 9,0 cần tổng ≥ 35
  assert.equal(needForOverall(26, 7.3), null);
  // Sau khi cộng thêm đúng mức cần, overall phải đạt mục tiêu.
  for (let s = 0; s <= 36; s += 0.5) for (let t = 0.5; t <= 9; t += 0.5) {
    const n = needForOverall(s, t);
    if (s + n <= 36) assert.ok(roundOverall((s + n) / 4) >= t, `${s} → ${t}`);
    if (n > 0) assert.ok(roundOverall((s + n - 0.5) / 4) < t, `${s} → ${t} (tối thiểu)`);
  }
});
