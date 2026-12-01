import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nightRate, hourlyWage, overtimePay, overtimeLimits } from '../src/lib/overtime.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('night overtime rates match Điều 57 NĐ 145/2020', () => {
  near(nightRate('weekday'), 2.0);
  near(nightRate('weekday', true), 2.1);
  near(nightRate('weekend'), 2.7);
  near(nightRate('holiday'), 3.9);
});

test('hourly wage and totals', () => {
  assert.equal(hourlyWage(10_400_000, 26, 8), 50_000);
  const r = overtimePay({ salary: 10_400_000, hours: { weekday: 10, weekend: 8, holiday: 8, night: 4 } });
  // 10×75k + 8×100k + 8×150k + 4×15k
  assert.equal(Math.round(r.total), 750_000 + 800_000 + 1_200_000 + 60_000);
  assert.equal(r.otHours, 26);
  assert.equal(r.overLimit, false);
  assert.equal(overtimePay({ salary: 1, hours: { weekday: 41 } }).overLimit, true);
});

// Điều 107 BLLĐ 2019 (40 giờ/tháng; 200 giờ/năm, 300 giờ/năm với một số ngành). Phần vượt giới hạn không được
// miễn thuế TNCN (khoản 3 Điều 26 NĐ 253/2026/NĐ-CP, hiệu lực 01/7/2026, áp dụng kỳ tính thuế 2026).
test('giờ vượt giới hạn Điều 107 BLLĐ 2019 – phần không được miễn thuế theo khoản 3 Điều 26 NĐ 253/2026/NĐ-CP', () => {
  const ok = overtimeLimits(40, 160);
  assert.equal(ok.over, false);
  assert.equal(ok.withinHours, 40);
  assert.equal(ok.yearTotal, 200);
  // 45 giờ trong tháng: vượt 5 giờ/tháng.
  assert.equal(overtimeLimits(45, 0).overHours, 5);
  // 30 giờ, đã làm 190 giờ từ đầu năm: vượt 20 giờ so với 200 giờ/năm.
  const y = overtimeLimits(30, 190);
  assert.equal(y.overMonth, 0);
  assert.equal(y.overYear, 20);
  assert.equal(y.overHours, 20);
  assert.equal(y.withinHours, 10);
  // Ngành được 300 giờ/năm: chưa vượt.
  assert.equal(overtimeLimits(30, 190, true).over, false);
  // Vượt cả tháng (10) và năm (25): giờ vượt trùng nhau ở cuối tháng → lấy phần lớn hơn.
  const both = overtimeLimits(50, 175);
  assert.equal(both.overMonth, 10);
  assert.equal(both.overYear, 25);
  assert.equal(both.overHours, 25);
  // Đã vượt năm từ trước: cả tháng này đều vượt, không vượt quá số giờ của tháng.
  assert.equal(overtimeLimits(12, 250).overHours, 12);
  assert.equal(overtimeLimits(-3, NaN).overHours, 0);
});
