import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseLocaleNumber } from '../src/lib/num-input.js';
import { PERCENT_ROWS, percentCalc, percentFormula } from '../src/lib/percent.js';

test('đọc số kiểu Việt Nam: dấu chấm hàng nghìn, dấu phẩy thập phân', () => {
  assert.equal(parseLocaleNumber('1.500.000'), 1500000);
  assert.equal(parseLocaleNumber('1.500'), 1500);
  assert.equal(parseLocaleNumber('25.000.000,5'), 25000000.5);
  assert.equal(parseLocaleNumber('12,5'), 12.5);
  assert.equal(parseLocaleNumber('1,500'), 1.5);
  assert.equal(parseLocaleNumber(' 1 500 000 '), 1500000);
  assert.equal(parseLocaleNumber('20%'), 20);
  assert.equal(parseLocaleNumber('-5'), -5);
  assert.equal(parseLocaleNumber('−5,5'), -5.5);
  assert.equal(parseLocaleNumber(42), 42);
});

test('số thập phân gõ bằng dấu chấm vẫn đúng (parseNum cũ đọc 0.125 thành 125)', () => {
  assert.equal(parseLocaleNumber('0.125'), 0.125);
  assert.equal(parseLocaleNumber('12.5'), 12.5);
  assert.equal(parseLocaleNumber('.5'), 0.5);
  assert.equal(parseLocaleNumber('3.14159'), 3.14159);
  assert.equal(parseLocaleNumber('1234.567'), 1234.567);
  assert.equal(parseLocaleNumber('1,500,000.75'), 1500000.75);
  assert.equal(parseLocaleNumber('1,500,000'), 1500000);
});

test('trang tiếng Anh: "1,500" là nghìn, "1.500" là thập phân', () => {
  assert.equal(parseLocaleNumber('1,500', 'en'), 1500);
  assert.equal(parseLocaleNumber('1.500', 'en'), 1.5);
  assert.equal(parseLocaleNumber('1,500,000', 'en'), 1500000);
  assert.equal(parseLocaleNumber('1.500.000', 'en'), 1500000);
  assert.equal(parseLocaleNumber('12.5', 'en'), 12.5);
});

test('ô trống hoặc không phải số → NaN (không tính bừa)', () => {
  for (const s of ['', '   ', 'abc', '12a', '1.2.3', '1,2,3', '1.5,5,5', '--5', '.', ',', null, undefined, '1e5', '<b>1</b>']) {
    assert.ok(Number.isNaN(parseLocaleNumber(s)), JSON.stringify(s));
  }
});

test('7 phép tính phần trăm', () => {
  assert.deepEqual(PERCENT_ROWS, ['of', 'ratio', 'change', 'discount', 'add', 'orig', 'net']);
  assert.equal(percentCalc('of', 20, 1500000).value, 300000);
  assert.deepEqual(percentCalc('ratio', 30, 120), { value: 25, pct: true });
  assert.equal(percentCalc('change', 80, 100).value, 25);
  assert.equal(percentCalc('change', 100, 80).value, -20);
  assert.deepEqual(percentCalc('discount', 800000, 20), { value: 640000, pct: false, part: 160000 });
  assert.equal(Math.round(percentCalc('add', 500000, 10).value), 550000);
  assert.deepEqual(percentCalc('orig', 800000, 20), { value: 1000000, pct: false, part: 200000 });
  const net = percentCalc('net', 1100000, 10);
  assert.equal(Math.round(net.value), 1000000);
  assert.equal(Math.round(net.part), 100000);
});

test('giảm 20% rồi tìm lại giá gốc là hai phép ngược nhau; cộng 10% rồi tách 10% cũng vậy', () => {
  for (const [price, pct] of [[1000000, 20], [259000, 35], [99.5, 12.5]]) {
    const sale = percentCalc('discount', price, pct).value;
    assert.ok(Math.abs(percentCalc('orig', sale, pct).value - price) < 1e-6);
    const gross = percentCalc('add', price, pct).value;
    assert.ok(Math.abs(percentCalc('net', gross, pct).value - price) < 1e-6);
  }
});

test('không tính được: chia cho 0, giảm 100%, thiếu số, dòng lạ', () => {
  assert.equal(percentCalc('ratio', 5, 0), null);
  assert.equal(percentCalc('change', 0, 5), null);
  assert.equal(percentCalc('orig', 800000, 100), null);
  assert.equal(percentCalc('orig', 800000, 120), null);
  assert.equal(percentCalc('net', 100, -100), null);
  assert.equal(percentCalc('of', NaN, 5), null);
  assert.equal(percentCalc('of', 5, undefined), null);
  assert.equal(percentCalc('nope', 1, 2), null);
  assert.equal(percentFormula('ratio', 5, 0), '');
});

test('công thức đã thay số của từng dòng', () => {
  const f = (x) => x.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  assert.equal(percentFormula('of', 20, 1500000, f), '1.500.000 × 20 ÷ 100 = 300.000');
  assert.equal(percentFormula('ratio', 30, 120, f), '30 ÷ 120 × 100 = 25%');
  assert.equal(percentFormula('change', 80, 100, f), '(100 − 80) ÷ 80 × 100 = +25%');
  assert.equal(percentFormula('change', 100, 80, f), '(80 − 100) ÷ 100 × 100 = -20%');
  assert.equal(percentFormula('discount', 800000, 20, f), '800.000 × (100 − 20) ÷ 100 = 640.000 (được giảm 160.000)');
  assert.equal(percentFormula('add', 500000, 10, f), '500.000 × (100 + 10) ÷ 100 = 550.000 (phần cộng thêm 50.000)');
  assert.equal(percentFormula('orig', 800000, 20, f), '800.000 ÷ (100 − 20) × 100 = 1.000.000 (đã giảm 200.000)');
  assert.equal(percentFormula('net', 1100000, 10, f), '1.100.000 ÷ (100 + 10) × 100 = 1.000.000 (phần cộng thêm 100.000)');
  assert.equal(percentFormula('discount', 80, 20, String, 'en'), '80 × (100 − 20) ÷ 100 = 64 (you save 16)');
});

test('PercentTool: ô nhập là text + inputmode decimal (type=number làm "1.500.000" thành rỗng), có công thức và lưu URL qua form-state', () => {
  const src = readFileSync(new URL('../src/components/tools/PercentTool.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /type="number"/);
  assert.match(src, /inputmode="decimal"/);
  assert.match(src, /percentFormula\(/);
  assert.match(src, /bindLiveForm\(/);
});
