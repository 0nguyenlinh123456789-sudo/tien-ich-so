import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { DEPOSIT_CAPS, depositCap, checkDepositRate } = await import('../src/lib/savings.js');
const { buildRecordContent } = await import('../src/lib/seo-content.js');

const rec = (p, t, r) => ({ tool: 'savings', lang: 'vi', section: 'finance', slug: 'x', params: { p, t, r } });

test('QĐ 2411/QĐ-NHNN Điều 1 (hiệu lực 20/11/2024): dưới 1 tháng 0,5%; 1 đến dưới 6 tháng 4,75% (QTDND, TCTCVM 5,25%)', () => {
  assert.deepEqual(DEPOSIT_CAPS, { doc: '2411/QĐ-NHNN', from: '20/11/2024', under1m: 0.5, under6m: 4.75, under6mQtdnd: 5.25 });
  assert.deepEqual(depositCap(0.5), { bank: 0.5, qtdnd: 0.5 });
  assert.deepEqual(depositCap(1), { bank: 4.75, qtdnd: 5.25 });
  assert.deepEqual(depositCap(5), { bank: 4.75, qtdnd: 5.25 });
  assert.equal(depositCap(6), null);
  assert.equal(depositCap(12), null);
});

test('QĐ 2411/QĐ-NHNN Điều 1 khoản 2, hiệu lực 20/11/2024: so lãi suất nhập với trần', () => {
  assert.equal(checkDepositRate(1, 4.75).level, 'ok');
  assert.equal(checkDepositRate(3, 5).level, 'qtdnd');
  assert.equal(checkDepositRate(3, 5.25).level, 'qtdnd');
  assert.equal(checkDepositRate(1, 5.5).level, 'over');
  assert.equal(checkDepositRate(6, 7).level, 'ok');
  assert.equal(checkDepositRate(12, 9).cap, null);
  assert.equal(checkDepositRate(1, NaN).level, 'ok');
});

test('QĐ 2411/QĐ-NHNN Điều 1 khoản 2, hiệu lực 20/11/2024: trang "1 tháng lãi 5,5%" tính theo trần 4,75%, không đưa số lãi ở 5,5%', () => {
  const c = buildRecordContent(rec(10e6, 1, 5.5));
  const cap = String(DEPOSIT_CAPS.under6m).replace('.', ',');
  assert.match(c.h1, new RegExp(`Trần là ${cap}%/năm`));
  assert.match(c.intro[0], /vượt mọi mức trần/);
  assert.match(c.intro[0], /39\.583 ₫/); // 10 triệu × 4,75% × 1/12
  const all = [c.h1, ...c.intro, ...c.table.flat(), ...c.faq.flatMap((f) => [f.q, f.a])].join(' ');
  assert.doesNotMatch(all, /45\.833/); // lãi ở 5,5%
  assert.match(c.faq[1].a, /^Không\./);
});

test('QĐ 2411/QĐ-NHNN Điều 1 khoản 2, hiệu lực 20/11/2024: trang "1 tháng lãi 5%" ghi rõ chỉ quỹ tín dụng nhân dân được trả tới 5,25%', () => {
  const c = buildRecordContent(rec(10e6, 1, 5));
  assert.match(c.intro[0], /quỹ tín dụng nhân dân/);
  assert.ok(c.table.some(([k, v]) => /quỹ tín dụng nhân dân/.test(k) && v === '41.667 ₫'));
});

test('trong trần hoặc kỳ hạn từ 6 tháng: giữ nguyên lãi suất của trang', () => {
  const a = buildRecordContent(rec(10e6, 1, 4));
  assert.equal(a.h1, 'Gửi 10.000.000 ₫ kỳ hạn 1 tháng, lãi 4%/năm được bao nhiêu?');
  assert.match(a.intro[2], /tối đa 4,75%\/năm/);
  const b = buildRecordContent(rec(100e6, 12, 7));
  assert.equal(b.h1, 'Gửi 100.000.000 ₫ kỳ hạn 12 tháng, lãi 7%/năm được bao nhiêu?');
  assert.doesNotMatch(b.intro.join(' '), /2411/);
  assert.match(b.intro[0], /7\.000\.000 ₫/);
});

test('QĐ 2411/QĐ-NHNN Điều 1 khoản 2, hiệu lực 20/11/2024: tiêu đề bản ghi vượt trần nêu trần 4,75%, ≤ 62 ký tự; bản ghi trong trần giữ tiêu đề', async () => {
  const { savingsTitle } = await import('../src/lib/savings.js');
  assert.equal(savingsTitle({ p: 10e6, t: 1, r: 5.5 }), 'Gửi 10 triệu kỳ hạn 1 tháng lãi 5,5% được không? Trần 4,75%');
  assert.equal(savingsTitle({ p: 10e6, t: 1, r: 5 }), 'Gửi 10 triệu kỳ hạn 1 tháng lãi 5% được không? Trần 4,75%');
  assert.ok(savingsTitle({ p: 100e6, t: 3, r: 5.5 }).length <= 62);
  assert.equal(savingsTitle({ p: 10e6, t: 1, r: 4 }), null);
  assert.equal(savingsTitle({ p: 10e6, t: 1, r: 4.75 }), null);
  assert.equal(savingsTitle({ p: 10e6, t: 6, r: 7 }), null);
});
