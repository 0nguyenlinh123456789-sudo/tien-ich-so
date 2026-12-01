import test from 'node:test';
import assert from 'node:assert/strict';
import { holidayList, paidHolidayTotal, hungKingsDay, CULTURE_DAY, HOLIDAY_YEAR } from '../src/lib/holidays-vn.js';

test('NQ 28/2026/QH16 Điều 2 khoản 1 (hiệu lực 01/7/2026): Ngày Văn hóa Việt Nam 24/11/2027 có trong lịch, là thứ Tư', () => {
  assert.equal(HOLIDAY_YEAR, 2027);
  const list = holidayList(true);
  const c = list.find((h) => h.from === '2027-11-24');
  assert.ok(c, 'missing 24/11');
  assert.equal(c.to, '2027-11-24');
  assert.match(c.note, /28\/2026\/QH16/);
  assert.equal(new Date('2027-11-24T00:00:00').getDay(), 3);
  assert.deepEqual([CULTURE_DAY.month, CULTURE_DAY.day, CULTURE_DAY.since], [11, 24, '2026-07-01']);
  assert.ok(holidayList(false).some((h) => h.name === 'Vietnam Culture Day'));
});

test('Điều 112 BLLĐ 2019 + NQ 28/2026/QH16: 11 ngày lễ hưởng lương trước 2026, 12 ngày từ 2026', () => {
  assert.equal(paidHolidayTotal(2025), 11);
  assert.equal(paidHolidayTotal(2026), 12);
  assert.equal(paidHolidayTotal(2027), 12);
});

test('holiday list is in date order (the timeline picks the next one by order)', () => {
  const from = holidayList(true).map((h) => h.from);
  assert.ok(from.every(Boolean));
  assert.deepEqual([...from].sort(), from);
  assert.equal(hungKingsDay(2027), '2027-04-16');
});
