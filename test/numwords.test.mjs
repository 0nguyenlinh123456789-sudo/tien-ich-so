import test from 'node:test';
import assert from 'node:assert/strict';
import { moneyToWords, parseAmount, formatAmount } from '../src/lib/numwords.js';

const MOT_TRIEU_HAI = 'Một triệu hai trăm năm mươi nghìn đồng chẵn';

test('VND có phần lẻ ",00" / ".00" (dán từ Excel) không bị đọc gấp 100 lần', () => {
  assert.equal(moneyToWords('1.250.000,00', 'VND', 'vi'), MOT_TRIEU_HAI);
  assert.equal(moneyToWords('1,250,000.00', 'VND', 'vi'), MOT_TRIEU_HAI);
  assert.equal(moneyToWords('5.000.000,00', 'VND', 'vi'), 'Năm triệu đồng chẵn');
  assert.equal(moneyToWords('1,250,000.00', 'VND', 'en'), 'One million two hundred and fifty thousand Vietnamese dong only');
});

test('VND kèm ký hiệu tiền tệ, khoảng trắng', () => {
  assert.equal(moneyToWords('1.250.000,00 đ', 'VND', 'vi'), MOT_TRIEU_HAI);
  assert.equal(moneyToWords('1.250.000đ', 'VND', 'vi'), MOT_TRIEU_HAI);
  assert.equal(moneyToWords('1.250.000 VND', 'VND', 'vi'), MOT_TRIEU_HAI);
  assert.equal(moneyToWords('1 250 000', 'VND', 'vi'), MOT_TRIEU_HAI);
});

test('nhóm 3 chữ số sau dấu là phân cách hàng nghìn', () => {
  assert.equal(moneyToWords('1.250', 'VND', 'vi'), 'Một nghìn hai trăm năm mươi đồng chẵn');
  assert.equal(moneyToWords('1250000', 'VND', 'vi'), MOT_TRIEU_HAI);
});

test('VND phần lẻ khác 0 được làm tròn và báo cho người dùng', () => {
  const p = parseAmount('1.250.000,50', 'VND');
  assert.equal(p.ok, true);
  assert.equal(p.intPart, '1250001');
  assert.equal(p.rounded, true);
  assert.equal(formatAmount(p, 'VND', 'vi'), '1.250.001 đ');
  assert.equal(parseAmount('1.250.000,00', 'VND').rounded, false);
});

test('dấu chấm, dấu phẩy lẫn lộn ("1,250.000") được đánh dấu để báo người dùng', () => {
  const p = parseAmount('1,250.000', 'VND');
  assert.equal(p.ok, true);
  assert.equal(p.intPart, '1250');
  assert.equal(p.ambiguous, true);
  assert.equal(parseAmount('1.250.000,00', 'VND').ambiguous, false);
  assert.equal(parseAmount('1.250.000', 'VND').ambiguous, false);
});

test('nhập không phải số → chuỗi rỗng, không ra "Không đồng"', () => {
  assert.equal(moneyToWords('abc', 'VND', 'vi'), '');
  assert.equal(moneyToWords('12abc', 'VND', 'vi'), '');
  assert.equal(moneyToWords('', 'VND', 'vi'), '');
  assert.equal(parseAmount('abc').ok, false);
  assert.equal(moneyToWords('0', 'VND', 'vi'), 'Không đồng chẵn');
});

test('USD giữ cách đọc cent', () => {
  assert.equal(moneyToWords('1,250.75', 'USD', 'en'), 'One thousand two hundred and fifty US dollars and seventy-five cents only');
  assert.equal(moneyToWords('1.250,75', 'USD', 'vi'), 'Một nghìn hai trăm năm mươi đô la Mỹ và bảy mươi lăm xu');
  assert.equal(formatAmount(parseAmount('1,250.75', 'USD'), 'USD', 'en'), '1,250.75 USD');
});

test('số âm', () => {
  assert.equal(moneyToWords('-1.000', 'VND', 'vi'), 'Âm một nghìn đồng chẵn');
});
