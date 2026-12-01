import test from 'node:test';
import assert from 'node:assert/strict';
import { numerologyProfile } from '../src/lib/numerology.js';

const now = new Date(2026, 11, 1); // 1/12/2026

test('Tháng cá nhân hiện tại tính theo năm hiện tại, không theo năm đang xem', () => {
  const a = numerologyProfile({ day: 15, month: 8, year: 1995, targetYear: 2027, now });
  assert.equal(a.personalYear, 7);
  assert.equal(a.personalMonth, 9);
  assert.deepEqual(a.personalMonthOf, { month: 12, year: 2026 });
  const b = numerologyProfile({ day: 15, month: 8, year: 1995, targetYear: 2026, now });
  assert.equal(b.personalYear, 6);
  assert.equal(b.personalMonth, 9);
});

test('Tháng cá nhân: 19/8/1995 vào tháng 12/2026 là 4 dù xem năm 2027', () => {
  assert.equal(numerologyProfile({ day: 19, month: 8, year: 1995, targetYear: 2027, now }).personalMonth, 4);
  assert.equal(numerologyProfile({ day: 19, month: 8, year: 1995, targetYear: 2026, now }).personalMonth, 4);
});
