import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { simulateFire, monthlyForFireAge, RETIRE_AGE } = await import('../src/lib/fire.js');
const { buildRecordContent } = await import('../src/lib/seo-content.js');

// Bản ghi đã xuất bản: tiet-kiem-1-trieu-moi-thang-lai-6-phan-tram-tu-25-tuoi-bao-gio-nghi-huu
const REC25 = { tool: 'fire', lang: 'vi', section: 'finance', slug: 'x', params: { currentAge: 25, initial: 0, monthly: 1000000, annualReturn: 6, contributionGrowth: 5, annualExpenses: 60000000, inflation: 4, withdrawalRate: 4, years: 30 } };

test('FIRE ngoài số năm mô phỏng: series liên tục 1..61 để vẽ theo năm; rows/finalBalance giữ nguyên', () => {
  const r = simulateFire({ currentAge: 30, monthly: 3e6, annualReturn: 8, annualExpenses: 180e6, inflation: 4, withdrawalRate: 4, years: 20 });
  assert.equal(r.fireAge, 91);
  assert.equal(r.fireYear, 61);
  assert.deepEqual(r.rows.map((x) => x.year), [...Array.from({ length: 20 }, (_, i) => i + 1), 61]);
  assert.deepEqual(r.series.map((x) => x.year), Array.from({ length: 61 }, (_, i) => i + 1));
  assert.equal(r.series.findIndex((x) => x.reached), 60);
  assert.equal(r.finalBalance, r.rows[19].balance);
  assert.equal(r.notEarly, true);
});

test('tuổi nghỉ hưu theo Điều 169 BLLĐ 45/2019/QH14, hiệu lực 01/01/2021 (hết lộ trình): nam 62, nữ 60 – lấy từ retirement-age.js', () => {
  assert.deepEqual(RETIRE_AGE, { male: 62, female: 60 });
  assert.equal(simulateFire({ ...REC25.params, monthly: 10e6 }).notEarly, false);
});

test('góp tăng 5%/năm vs góp cố định 1 triệu/tháng, lãi 6%, 30 năm', () => {
  const g = simulateFire(REC25.params), f = simulateFire({ ...REC25.params, contributionGrowth: 0 });
  assert.equal(Math.round(g.finalBalance), 1752276155);
  assert.equal(Math.round(g.finalContributed), 797266170);
  assert.equal(g.fireAge, 82);
  assert.equal(Math.round(g.finalMonthly), 4116136);
  assert.equal(Math.round(f.finalBalance), 974512973);
  assert.equal(f.finalContributed, 360000000);
  assert.equal(f.fireAge, null);
});

test('monthlyForFireAge: mức góp trả về đạt FIRE đúng tuổi đích, bớt 10.000 ₫ thì không', () => {
  for (const age of [45, 50, 55]) {
    const x = monthlyForFireAge(REC25.params, age);
    assert.equal(x % 10000, 0);
    assert.ok(simulateFire({ ...REC25.params, monthly: x }).fireAge <= age, `age ${age}`);
    assert.ok(simulateFire({ ...REC25.params, monthly: x - 10000 }).fireAge > age, `age ${age} - step`);
  }
  assert.equal(monthlyForFireAge(REC25.params, 25), null);
  assert.equal(monthlyForFireAge({ ...REC25.params, annualExpenses: 0 }, 50), null);
  assert.equal(monthlyForFireAge({ ...REC25.params, initial: 1e12 }, 50), 0);
});

test('trang FIRE nói rõ giả định tăng 5%/năm ngay tiêu đề và câu đầu, kèm phương án góp cố định', () => {
  const c = buildRecordContent(REC25);
  assert.match(c.h1, /mỗi năm tăng 5%/);
  assert.match(c.h1, /có nghỉ hưu sớm được không\?/);
  assert.match(c.description, /mỗi năm tăng 5%/);
  assert.match(c.description, /tuổi 82/);
  assert.match(c.intro[0], /không còn là nghỉ hưu sớm/);
  assert.doesNotMatch(c.intro.join(' '), /đầu tư đều/);
  assert.ok(c.intro.some((x) => x.includes('974.512.973') && x.includes('cố định')));
  assert.ok(c.table.some(([k, v]) => k === 'Tăng tiền góp' && v === '5%/năm'));
  assert.match(c.faq[0].a, /Góp cố định 1\.000\.000 ₫\/tháng: khoảng 974\.512\.973 ₫/);
  assert.match(c.faq[0].a, /tăng tiền góp 5%: khoảng 1\.752\.276\.155 ₫/);
});

test('trang FIRE góp cố định: không nhắc mức tăng; trang đạt sớm giữ câu hỏi "bao giờ nghỉ hưu sớm?"', () => {
  const flat = buildRecordContent({ ...REC25, params: { ...REC25.params, contributionGrowth: 0 } });
  assert.doesNotMatch(flat.h1 + flat.intro.join(' '), /tăng \d/);
  assert.match(flat.intro[0], /cố định/);
  const early = buildRecordContent({ ...REC25, params: { ...REC25.params, currentAge: 30, monthly: 10e6, annualReturn: 10, annualExpenses: 180e6 } });
  assert.match(early.h1, /bao giờ nghỉ hưu sớm\?$/);
  assert.match(early.intro[0], /tuổi 50/);
  const en = buildRecordContent({ ...REC25, lang: 'en' });
  assert.match(en.h1, /rising 5% a year/);
  assert.match(en.intro[0], /not early retirement/);
});
