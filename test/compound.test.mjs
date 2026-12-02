import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { compound, compoundTable, doublingYears } = await import('../src/lib/fire.js');
const { getTool } = await import('../src/data/tools.js');

const n = (x) => Math.round(x).toLocaleString('vi-VN');

test('lãi kép một lần: 100 triệu, 8%/năm, 10 năm = 100 triệu × 1,08^10 = 215.892.500', () => {
  const r = compound({ initial: 100e6, monthly: 0, annualReturn: 8, years: 10 });
  assert.equal(Math.round(r.total), Math.round(100e6 * Math.pow(1.08, 10)));
  assert.equal(Math.round(r.total), 215892500);
  assert.equal(r.contributed, 100e6);
  assert.equal(Math.round(r.interest), 115892500);
});

test('góp 3 triệu/tháng, 8%/năm, 10 năm: góp 360 triệu, có 540.372.820 (góp cuối tháng, lãi tháng quy đổi từ lãi năm)', () => {
  const r = compound({ initial: 0, monthly: 3e6, annualReturn: 8, years: 10 });
  const i = Math.pow(1.08, 1 / 12) - 1;
  assert.equal(Math.round(r.total), Math.round(3e6 * (Math.pow(1 + i, 120) - 1) / i));
  assert.equal(Math.round(r.total), 540372820);
  assert.equal(r.contributed, 360e6);
  assert.equal(compound({ initial: 5e6, monthly: 1e6, annualReturn: 0, years: 2 }).total, 29e6);
});

test('bảng lãi kép từng năm: mỗi dòng bằng compound() ở năm đó, dòng cuối bằng kết quả tổng', () => {
  const q = { initial: 100e6, monthly: 3e6, annualReturn: 8, years: 10 };
  const rows = compoundTable(q);
  assert.equal(rows.length, 10);
  assert.deepEqual(rows.map((x) => x.year), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(Math.round(rows[0].total), Math.round(100e6 * 1.08 + compound({ initial: 0, monthly: 3e6, annualReturn: 8, years: 1 }).total));
  assert.equal(rows[9].total, compound(q).total);
  assert.equal(Math.round(rows[9].total), 756265319);
  assert.equal(rows[9].contributed, 460e6);
  assert.ok(rows.every((x, k) => k === 0 || x.total > rows[k - 1].total));
  assert.ok(rows.every((x) => Math.abs(x.total - x.contributed - x.interest) < 1e-6));
});

test('bảng lãi kép: đầu vào hỏng hoặc quá lớn không gây lỗi', () => {
  assert.deepEqual(compoundTable({ initial: 1e6, monthly: 0, annualReturn: 5, years: 0 }), []);
  assert.deepEqual(compoundTable({ initial: 'x', monthly: null, annualReturn: 'y', years: 'z' }), []);
  assert.equal(compoundTable({ initial: 1e6, monthly: 0, annualReturn: 5, years: 500 }).length, 100);
  assert.equal(compoundTable({ initial: -5, monthly: -5, annualReturn: 5, years: 2 })[1].total, 0);
});

test('thời gian gấp đôi: 8%/năm → 9,0 năm; 6%/năm → 11,9 năm; lãi ≤ 0 → null', () => {
  assert.equal(doublingYears(8).toFixed(1), '9.0');
  assert.equal(doublingYears(6).toFixed(1), '11.9');
  assert.equal(doublingYears(100), 1);
  assert.equal(doublingYears(0), null);
  assert.equal(doublingYears(-2), null);
  assert.equal(doublingYears('abc'), null);
});

test('FAQ công cụ lãi kép/FIRE: các số ví dụ khớp src/lib/fire.js', () => {
  const faq = getTool('fire').faq;
  const vi = faq.map((f) => f.a.vi).join(' '), en = faq.map((f) => f.a.en).join(' ');
  const lump = compound({ initial: 100e6, monthly: 0, annualReturn: 8, years: 10 });
  const dep = compound({ initial: 0, monthly: 3e6, annualReturn: 8, years: 10 });
  for (const x of [lump.total, dep.total, dep.interest]) {
    assert.ok(vi.includes(n(x)), `FAQ tiếng Việt thiếu ${n(x)}`);
    assert.ok(en.includes(Math.round(x).toLocaleString('en-US')), `FAQ tiếng Anh thiếu ${Math.round(x).toLocaleString('en-US')}`);
  }
  assert.equal(n(dep.contributed), '360.000.000');
  assert.equal(100e6 * (1 + 0.08 * 10), 180e6); // lãi đơn nêu trong FAQ
  assert.equal(180e6 / 0.04, 4.5e9); // quy tắc 4%: 25 lần chi tiêu năm
  assert.equal(Math.round(1e9 / Math.pow(1.04, 20) / 1e6), 456); // sức mua của 1 tỷ sau 20 năm lạm phát 4%
  assert.ok(vi.includes('4,5 tỷ') && vi.includes('456 triệu') && vi.includes('9,0 năm') && vi.includes('11,9 năm'));
  for (const f of faq) for (const l of ['vi', 'en']) assert.doesNotMatch(f.q[l] + f.a[l], /[<>]/, 'FAQ là văn bản thuần');
});
