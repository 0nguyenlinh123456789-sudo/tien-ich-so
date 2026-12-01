import test from 'node:test';
import assert from 'node:assert/strict';
import { ymdDiff, addMonthsClamped, birthdays, lunarAge } from '../src/lib/date-diff.js';

const D = (y, m, d) => new Date(y, m - 1, d);

test('ymdDiff never goes negative when the start day is 29–31 and the end is early March', () => {
  assert.deepEqual(ymdDiff(D(1995, 1, 31), D(2026, 3, 1)), [31, 1, 1]);
  assert.deepEqual(ymdDiff(D(2024, 1, 31), D(2024, 3, 1)), [0, 1, 1]);
  assert.deepEqual(ymdDiff(D(1990, 1, 30), D(2026, 3, 1)), [36, 1, 1]);
  for (const [a, b] of [[D(2023, 1, 29), D(2023, 3, 2)], [D(2020, 3, 31), D(2020, 5, 1)], [D(2021, 5, 31), D(2021, 7, 1)], [D(2000, 2, 29), D(2026, 3, 1)]]) {
    assert.ok(ymdDiff(a, b).every((x) => x >= 0), `${a} → ${b}`);
  }
});

test('ymdDiff: ordinary cases, same day, order-independent', () => {
  assert.deepEqual(ymdDiff(D(1995, 8, 15), D(2026, 12, 1)), [31, 3, 16]);
  assert.deepEqual(ymdDiff(D(2026, 12, 1), D(2026, 12, 1)), [0, 0, 0]);
  assert.deepEqual(ymdDiff(D(2026, 12, 25), D(2026, 12, 1)), ymdDiff(D(2026, 12, 1), D(2026, 12, 25)));
  assert.deepEqual(ymdDiff(D(2026, 1, 31), D(2026, 3, 31)), [0, 2, 0]);
});

test('months are counted from the start date, not chained (31/1 + 2 tháng = 31/3)', () => {
  assert.deepEqual(addMonthsClamped(D(2026, 1, 31), 1), D(2026, 2, 28));
  assert.deepEqual(addMonthsClamped(D(2026, 1, 31), 2), D(2026, 3, 31));
  assert.deepEqual(addMonthsClamped(D(2024, 1, 31), 1), D(2024, 2, 29));
});

test('birthdays: 29/2 is kept on 28/2 in common years', () => {
  const r = birthdays(D(2000, 2, 29), D(2026, 2, 28));
  assert.deepEqual(r.last, D(2026, 2, 28));
  assert.deepEqual(r.next, D(2027, 2, 28));
  assert.deepEqual(birthdays(D(1995, 8, 15), D(2026, 12, 1)).next, D(2027, 8, 15));
});

test('lunarAge: tuổi mụ counts Tết; born before Tết belongs to the previous lunar year', () => {
  const a = lunarAge(D(1995, 1, 31), D(2026, 12, 1)); // 31/1/1995 = mùng 1 Tết Ất Hợi
  assert.deepEqual([a.age, a.lunarYear, a.canChi, a.animal], [32, 1995, 'Ất Hợi', 'Hợi']);
  const b = lunarAge(D(1995, 1, 30), D(2026, 12, 1));
  assert.deepEqual([b.age, b.canChi], [33, 'Giáp Tuất']);
  // Before Tết Bính Ngọ (17/2/2026) the target is still in lunar year 2025.
  assert.equal(lunarAge(D(1995, 8, 15), D(2026, 2, 16)).age, 31);
  assert.equal(lunarAge(D(1995, 8, 15), D(2026, 2, 17)).age, 32);
  assert.equal(lunarAge(D(1700, 1, 1), D(2026, 1, 1)), null);
});
