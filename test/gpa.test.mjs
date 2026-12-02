import test from 'node:test';
import assert from 'node:assert/strict';
import { computeGpa, classifyGpa, fmtDecimal } from '../src/lib/gpa.js';

const course = (credits, score) => ({ credits, score: String(score) });

test('GPA 3,19697 (33 TC): xếp Khá, hiển thị 3.196 – không hiện "3.20" cạnh mốc Giỏi 3,2', () => {
  const r = computeGpa([course(3, 8.2), ...Array(8).fill(course(3, 7.5)), course(2, 9), course(2, 9), course(2, 8.2)], true);
  assert.equal(r.credits, 33);
  assert.ok(Math.abs(r.g4 - 105.5 / 33) < 1e-12);
  const c = classifyGpa(r.g4, 'vi');
  assert.equal(c.rank, 'Khá');
  assert.equal(c.near, 3.2);
  assert.equal(c.text, '3.196');
  assert.ok(Number(c.text) < 3.2);
});

test('GPA 111,5/31 = 3,59677: xếp Giỏi, hiển thị 3.596 (không hiện 3.60)', () => {
  const r = computeGpa([course(18, 9), course(1, 8.2), course(12, 7.5)], true);
  assert.equal(r.credits, 31);
  const c = classifyGpa(r.g4, 'vi');
  assert.deepEqual([c.rank, c.near, c.text], ['Giỏi', 3.6, '3.596']);
});

test('GPA 249,5/100 = 2,495: xếp Trung bình, hiển thị 2.495 (không hiện 2.50)', () => {
  const r = computeGpa([course(99, 6.8), course(1, 6.0)], true);
  assert.equal(r.credits, 100);
  const c = classifyGpa(r.g4, 'vi');
  assert.deepEqual([c.rank, c.near, c.text], ['Trung bình', 2.5, '2.495']);
});

test('GPA bình thường và đúng mốc: 3,00 Khá; 3,20 Giỏi; không có gợi ý sát mốc', () => {
  const r = computeGpa([course(3, 8.2), course(2, 7.5), course(3, 6.8), { credits: 3, score: '' }], true);
  assert.equal(r.credits, 8);
  assert.deepEqual(r.letters.map((x) => x && x.letter), ['B+', 'B', 'C+', null]);
  assert.deepEqual(classifyGpa(r.g4, 'vi'), { rank: 'Khá', text: '3.00', shown: '3,00', near: null });
  assert.deepEqual(classifyGpa(16 / 5, 'vi'), { rank: 'Giỏi', text: '3.20', shown: '3,20', near: null });
  assert.equal(classifyGpa(4, 'en').rank, 'Excellent');
});

test('Thang không có điểm cộng: 8,2 → B (3 điểm); dòng không hợp lệ bị bỏ qua', () => {
  const r = computeGpa([course(3, 8.2), course(0, 9), course(2, 11)], false);
  assert.equal(r.credits, 3);
  assert.equal(r.g4, 3);
  assert.equal(computeGpa([], true).g4, null);
});

test('số GPA lớn, ghi chú sát mốc và thang dùng cùng chuỗi tiếng Việt (dấu phẩy): 3,196 chứ không phải 3.196', () => {
  const vi = classifyGpa(105.5 / 33, 'vi'), en = classifyGpa(105.5 / 33, 'en');
  assert.equal(vi.shown, '3,196');
  assert.equal(en.shown, '3.196');
  assert.equal(classifyGpa(3.5, 'vi').shown, '3,50');
  assert.equal(fmtDecimal(7.456, 'vi'), '7,46');
  assert.equal(fmtDecimal(7.456, 'en'), '7.46');
});
