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

test('Điều 169 BLLĐ 45/2019/QH14, hiệu lực 01/01/2021: FIRE ở 60–61 tuổi mới tới tuổi nghỉ hưu của nữ, chưa tới mốc 62 của nam', async () => {
  const { lateNote, pastRetire } = await import('../src/lib/fire.js');
  assert.equal(pastRetire(59), null);
  assert.equal(pastRetire(60), 'female');
  assert.equal(pastRetire(61), 'female');
  assert.equal(pastRetire(62), 'both');
  assert.equal(pastRetire(null), null);
  assert.equal(lateNote(45), '');
  assert.match(lateNote(61), /tuổi nghỉ hưu theo luật của nữ \(60\), chỉ còn 1 năm là tới mốc 62 của nam/);
  assert.doesNotMatch(lateNote(60) + lateNote(61), /qua tuổi nghỉ hưu|cả nam/);
  assert.match(lateNote(62), /của cả nam \(62\) và nữ \(60\)/);
  assert.match(lateNote(60, 'en'), /women \(60\) and 2 years short of the men’s age \(62\)/);
  assert.match(lateNote(61, 'en'), /1 year short/);
  assert.match(lateNote(70, 'en'), /both men \(62\) and women \(60\)/);
  // Trang: góp 2,22 triệu/tháng từ 25 tuổi → FIRE ở 60; 2,13 triệu → 61; 2,04 triệu → 62.
  for (const [monthly, age, re] of [[2.22e6, 60, /gần như không còn là nghỉ hưu sớm/], [2.13e6, 61, /gần như không còn là nghỉ hưu sớm/], [2.04e6, 62, /không còn là nghỉ hưu sớm vì đã tới hoặc qua tuổi nghỉ hưu theo luật của cả nam \(62\) và nữ \(60\)/]]) {
    const params = { ...REC25.params, monthly };
    assert.equal(simulateFire(params).fireAge, age);
    const c = buildRecordContent({ ...REC25, params });
    assert.match(c.intro[0], re, `age ${age}`);
    if (age < 62) assert.doesNotMatch(c.intro[0], /qua tuổi nghỉ hưu/, `age ${age}`);
    const en = buildRecordContent({ ...REC25, lang: 'en', params });
    assert.match(en.intro[0], age < 62 ? /hardly early retirement/ : /not early retirement/, `en age ${age}`);
  }
});

test('tiêu đề bản ghi FIRE nói rõ góp tăng 5%/năm và ≤ 62 ký tự (mọi bản ghi đã xuất bản)', async () => {
  const fs = await import('node:fs');
  const { fireTitle } = await import('../src/lib/fire.js');
  assert.equal(fireTitle(REC25.params), '25 tuổi góp 1 triệu/tháng tăng 5%/năm, lãi 6%: về hưu sớm?');
  assert.equal(fireTitle({ ...REC25.params, currentAge: 30, annualReturn: 10 }, 'en'), 'Invest 1 million VND/month (+5%/yr) at 10%: when to retire?');
  assert.equal(fireTitle({ ...REC25.params, contributionGrowth: 0 }), '25 tuổi góp 1 triệu/tháng cố định, lãi 6%: về hưu sớm?');
  const dir = new URL('../src/data/published/finance/', import.meta.url);
  const recs = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'))).filter((r) => r.tool === 'fire');
  assert.ok(recs.length > 0);
  for (const r of recs) {
    const t = fireTitle(r.params, r.lang);
    assert.ok(t.length <= 62, `${r.slug}: ${t.length}`);
    if (Number(r.params.contributionGrowth) > 0) assert.match(t, r.lang === 'en' ? /\+5%\/yr/ : /tăng 5%\/năm/);
  }
});
