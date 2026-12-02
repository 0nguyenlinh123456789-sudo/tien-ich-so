import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { savingsSchedule } from '../src/lib/savings.js';

test('1 kỳ hạn: 100 triệu, 5,5%/năm, 12 tháng → lãi 5.500.000', () => {
  const s = savingsSchedule({ p: 100e6, r: 5.5, t: 12, once: true });
  assert.equal(s.terms, 1);
  assert.equal(s.months, 12);
  assert.equal(Math.round(s.interest), 5500000);
  assert.equal(Math.round(s.end), 105500000);
  assert.equal(s.roll, false);
});

test('1 kỳ hạn 1 tháng: 10 triệu, 4,75%/năm → lãi 39.583 (gốc × lãi suất × 1 ÷ 12)', () => {
  const s = savingsSchedule({ p: 10e6, r: 4.75, t: 1, once: true, roll: true, years: 5 });
  assert.equal(s.rows.length, 1);
  assert.equal(Math.round(s.interest), 39583);
});

test('tái tục gốc lẫn lãi: 100 triệu, 6%/năm, kỳ hạn 6 tháng, 2 năm = 100 triệu × 1,03^4', () => {
  const s = savingsSchedule({ p: 100e6, r: 6, t: 6, years: 2, roll: true });
  assert.equal(s.terms, 4);
  assert.equal(Math.round(s.end), Math.round(100e6 * Math.pow(1.03, 4)));
  assert.deepEqual(s.rows.map((x) => x.month), [6, 12, 18, 24]);
  assert.equal(Math.round(s.rows[0].interest), 3000000);
  assert.equal(Math.round(s.rows[1].interest), 3090000);
  assert.equal(s.roll, true);
});

test('không tái tục lãi (lĩnh lãi mỗi kỳ): lãi các kỳ bằng nhau', () => {
  const s = savingsSchedule({ p: 100e6, r: 6, t: 6, years: 2, roll: false });
  assert.ok(s.rows.every((x) => Math.round(x.interest) === 3000000));
  assert.equal(Math.round(s.end), 112000000);
});

test('thời gian gửi ngắn hơn kỳ hạn → 0 kỳ; đầu vào hỏng không ra NaN', () => {
  const s = savingsSchedule({ p: 100e6, r: 6, t: 36, years: 1 });
  assert.equal(s.terms, 0);
  assert.equal(s.end, 100e6);
  assert.equal(s.interest, 0);
  const bad = savingsSchedule({ p: 'x', r: 'y', t: 'z' });
  assert.ok(Number.isFinite(bad.end) && bad.end === 0);
});

test('QĐ 2411/QĐ-NHNN Điều 1 khoản 2, hiệu lực 20/11/2024: số trần chép trong case savings của seo-content.js khớp DEPOSIT_CAPS', async () => {
  await import('./helpers/json-hook.mjs');
  const { DEPOSIT_CAPS } = await import('../src/lib/savings.js');
  const { buildRecordContent } = await import('../src/lib/seo-content.js');
  const c = buildRecordContent({ tool: 'savings', lang: 'vi', section: 'finance', slug: 'x', params: { p: 10e6, t: 3, r: 6 } });
  const all = [c.h1, ...c.intro, ...c.faq.flatMap((f) => [f.q, f.a])].join(' ');
  const pc = (x) => String(x).replace('.', ',');
  assert.ok(all.includes(`${pc(DEPOSIT_CAPS.under6m)}%/năm`));
  assert.ok(all.includes(`${pc(DEPOSIT_CAPS.under6mQtdnd)}%/năm`));
  assert.ok(all.includes(`Quyết định ${DEPOSIT_CAPS.doc}`));
  assert.ok(all.includes(`áp dụng từ ${DEPOSIT_CAPS.from}`));
  // Số chính của trang tính ở mức trần ngân hàng: 10 triệu × 4,75% × 3 ÷ 12 = 118.750 đ
  assert.match(c.intro[0], /118\.750 ₫/);
});

test('SavingsTool lưu thông số lên URL qua form-state (bindLiveForm) và dùng savingsSchedule', () => {
  const src = readFileSync(new URL('../src/components/tools/SavingsTool.astro', import.meta.url), 'utf8');
  assert.match(src, /bindLiveForm\(form, calc\)/);
  assert.match(src, /savingsSchedule\(/);
  assert.match(src, /name="p" inputmode="numeric" data-money/);
});
