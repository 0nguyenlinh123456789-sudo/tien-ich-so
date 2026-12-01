import test from 'node:test';
import assert from 'node:assert/strict';
import { convert, feetInches, UNITS } from '../src/lib/units.js';

test('m → ft+in is shown as feet and inches, not decimal feet', () => {
  assert.deepEqual(feetInches(convert('length', 1.7, 'm', 'in')), { ft: 5, inch: 6.9, neg: false });
  assert.deepEqual(feetInches(convert('length', 170, 'cm', 'in')), { ft: 5, inch: 6.9, neg: false });
});

test('5′7″ → cm uses 67 inches (170,18 cm)', () => {
  assert.ok(Math.abs(convert('length', 5 + 7 / 12, 'ftin', 'cm') - 170.18) < 1e-9);
  assert.ok(Math.abs(convert('length', 67, 'in', 'cm') - 170.18) < 1e-9);
});

test('rounding carries 12″ into a foot (182,8 cm → 6′ 0″)', () => {
  assert.deepEqual(feetInches(182.8 / 2.54), { ft: 6, inch: 0, neg: false });
  assert.deepEqual(feetInches(71.94), { ft: 5, inch: 11.9, neg: false });
  assert.deepEqual(feetInches(72), { ft: 6, inch: 0, neg: false });
});

test('ft+in stays a length unit with the foot factor', () => {
  assert.equal(UNITS.length.units.ftin.f, 0.3048);
  assert.ok(Math.abs(convert('length', 1, 'in', 'cm') - 2.54) < 1e-12);
});
