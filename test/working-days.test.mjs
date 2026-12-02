import test from 'node:test';
import assert from 'node:assert/strict';
import { workingDays, addWorkingDays } from '../src/lib/date-diff.js';

const D = (y, m, d) => new Date(y, m - 1, d);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const HOL = { skipHolidays: true };

test('workingDays without holidays keeps the old rule: Monday–Friday, end date excluded, order-free', () => {
  // 1/3/2027 là thứ Hai: 1/3 → 8/3 có 5 ngày làm việc.
  assert.equal(workingDays(D(2027, 3, 1), D(2027, 3, 8)).count, 5);
  assert.equal(workingDays(D(2027, 3, 8), D(2027, 3, 1)).count, 5);
  assert.equal(workingDays(D(2027, 3, 1), D(2027, 3, 1)).count, 0);
  assert.equal(workingDays(D(2027, 3, 1), D(2027, 3, 1), { inclusive: true }).count, 1);
  assert.equal(workingDays(D(2027, 3, 1), D(2027, 3, 5), { inclusive: true }).count, 5);
  const r = workingDays(D(2027, 3, 1), D(2027, 3, 8), { satWork: true });
  assert.deepEqual([r.count, r.rest], [6, 1]);
});

test('Thông báo 11483/TB-BNV + Điều 111 khoản 3 BLLĐ 2019: tuần Tết 01–12/02/2027 chỉ còn 5 ngày làm việc (trừ 4, 5, 8/2 và nghỉ bù 9, 10/2)', () => {
  const r = workingDays(D(2027, 2, 1), D(2027, 2, 12), { ...HOL, inclusive: true });
  assert.equal(r.count, 5); // 1, 2, 3, 11, 12/2
  assert.deepEqual(r.skipped.map((x) => x.date), ['2027-02-04', '2027-02-05', '2027-02-08', '2027-02-09', '2027-02-10']);
  assert.deepEqual(r.skipped.filter((x) => x.comp).map((x) => x.date), ['2027-02-09', '2027-02-10']);
  assert.equal(r.rest, 2);
  assert.deepEqual(r.uncovered, []);
  assert.equal(workingDays(D(2027, 2, 1), D(2027, 2, 12), { inclusive: true }).count, 10);
});

test('Điều 111 khoản 3 BLLĐ 2019: 26/4–7/5/2027 trừ 30/4 và nghỉ bù 3/5 (1/5 là thứ Bảy); làm cả thứ Bảy thì trừ 30/4, 1/5, không có nghỉ bù', () => {
  const r = workingDays(D(2027, 4, 26), D(2027, 5, 7), { ...HOL, inclusive: true });
  assert.equal(r.count, 8);
  assert.deepEqual(r.skipped.map((x) => x.date), ['2027-04-30', '2027-05-03']);
  const s = workingDays(D(2027, 4, 26), D(2027, 5, 7), { ...HOL, inclusive: true, satWork: true });
  assert.equal(s.count, 9); // 12 ngày − 1 Chủ nhật (2/5) − 2 ngày lễ (30/4, 1/5)
  assert.deepEqual(s.skipped.map((x) => x.date), ['2027-04-30', '2027-05-01']);
});

test('Điều 112 BLLĐ 2019 + NQ 28/2026/QH16: cả năm 2027 có 261 ngày thứ Hai–thứ Sáu, trừ 12 ngày lễ và nghỉ bù rơi vào ngày thường còn 249', () => {
  const plain = workingDays(D(2027, 1, 1), D(2027, 12, 31), { inclusive: true });
  const r = workingDays(D(2027, 1, 1), D(2027, 12, 31), { ...HOL, inclusive: true });
  assert.equal(plain.count, 261);
  assert.equal(r.skipped.length, 12);
  assert.equal(r.count, 249);
  assert.deepEqual(r.skipped.map((x) => x.date), ['2027-01-01', '2027-02-04', '2027-02-05', '2027-02-08', '2027-02-09', '2027-02-10', '2027-04-16', '2027-04-30', '2027-05-03', '2027-09-02', '2027-09-03', '2027-11-24']);
});

test('years without holiday data are reported as uncovered and nothing is skipped there', () => {
  const r = workingDays(D(2026, 12, 28), D(2027, 1, 8), { ...HOL, inclusive: true });
  assert.deepEqual(r.uncovered, [2026]);
  assert.deepEqual(r.skipped.map((x) => x.date), ['2027-01-01']);
  assert.equal(r.count, 9);
  const past = workingDays(D(2026, 4, 27), D(2026, 5, 4), HOL);
  assert.deepEqual([past.count, past.skipped.length, past.uncovered], [5, 0, [2026]]);
  assert.deepEqual(workingDays(D(2026, 4, 27), D(2026, 5, 4)).uncovered, []);
});

test('addWorkingDays: +15 ngày làm việc từ 25/01/2027 nhảy qua kỳ nghỉ Tết 04–10/02 (Thông báo 11483/TB-BNV) → 22/02 thay vì 15/02', () => {
  assert.equal(iso(addWorkingDays(D(2027, 1, 25), 15).date), '2027-02-15');
  const r = addWorkingDays(D(2027, 1, 25), 15, HOL);
  assert.equal(iso(r.date), '2027-02-22');
  assert.equal(r.skipped.length, 5);
  assert.deepEqual(r.uncovered, []);
});

test('addWorkingDays: zero, negative, Saturday working week and uncovered years', () => {
  assert.equal(iso(addWorkingDays(D(2027, 3, 3), 0, HOL).date), '2027-03-03');
  assert.equal(iso(addWorkingDays(D(2027, 3, 8), -1).date), '2027-03-05');
  assert.equal(iso(addWorkingDays(D(2027, 5, 4), -1, HOL).date), '2027-04-29'); // lùi qua nghỉ bù 3/5 và 30/4
  assert.equal(iso(addWorkingDays(D(2027, 3, 5), 1, { satWork: true }).date), '2027-03-06');
  assert.equal(iso(addWorkingDays(D(2027, 4, 29), 1, { ...HOL, satWork: true }).date), '2027-05-03'); // 30/4, 1/5 lễ; 2/5 Chủ nhật
  const r = addWorkingDays(D(2026, 12, 30), 3, HOL);
  assert.equal(iso(r.date), '2027-01-05'); // 31/12, (1/1 lễ), 4/1, 5/1
  assert.deepEqual(r.uncovered, [2026]);
  assert.ok(Number.isNaN(+addWorkingDays(new Date(NaN), 5).date));
});
