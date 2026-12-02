// Audit home-7 ("Căn cứ số liệu · đối chiếu lần cuối") and home-10 ("Thay đổi gì cho bạn" on /van-ban-moi).
// Nothing shown may be invented: document numbers must already be in tax-vn.json, figures come from the
// calculators' own data, and the one decree read for this page is pinned to its articles below.
import './helpers/json-hook.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const { legalBasisFor, TAX_FIGURES, TOOL_FIGURES, dmy } = await import('../src/lib/legal-basis.js');
const { impactNote, impactItems, ND424_TNLD, TOPIC_TOOLS } = await import('../src/lib/legal-impact.js');
const { getTool } = await import('../src/data/tools.js');

const TAX = JSON.parse(fs.readFileSync(new URL('../src/config/tax-vn.json', import.meta.url), 'utf8'));
const UPDATES = JSON.parse(fs.readFileSync(new URL('../src/data/legal-updates.json', import.meta.url), 'utf8'));

test('every document number in the basis block is quoted from tax-vn.json (nothing typed in by hand)', () => {
  for (const [key, f] of Object.entries(TAX_FIGURES)) {
    if (f.doc) assert.ok(TAX._note.includes(f.doc), `${key}: "${f.doc}" is not in tax-vn.json _note`);
  }
  for (const [tool, keys] of Object.entries(TOOL_FIGURES)) {
    assert.ok(getTool(tool), `unknown tool ${tool}`);
    for (const k of keys) assert.ok(TAX_FIGURES[k], `${tool}: unknown figure ${k}`);
  }
});

test('salary: figures, documents and the check date all come from tax-vn.json', () => {
  const b = legalBasisFor('salary', 'vi');
  assert.equal(b.verifiedAt, dmy(TAX.verifiedAt));
  const text = b.items.map((i) => `${i.label}: ${i.value} · ${i.doc}`).join('\n');
  const vn = (n) => new Intl.NumberFormat('vi-VN').format(n);
  assert.ok(text.includes(vn(TAX.personalDeduction)) && text.includes(vn(TAX.dependentDeduction)));
  assert.ok(text.includes(vn(TAX.baseSalary)));
  for (const p of TAX.regionalMinWagePeriods) {
    assert.ok(text.includes(p.source), `minimum-wage source ${p.source} missing`);
    assert.ok(text.includes(vn(p.values['1'])));
  }
  assert.ok(text.includes('NQ 110/2025/UBTVQH15') && text.includes('Luật Thuế TNCN 109/2025/QH15'));
  assert.doesNotMatch(text, /undefined|NaN/);
});

test('English labels exist; tools without recorded data render nothing', () => {
  const en = legalBasisFor('pitannual', 'en');
  assert.equal(en.items.length, 2);
  assert.match(en.items[0].label, /deduction/i);
  for (const id of ['electric', 'water', 'lunar', 'portfolio', 'no-such-tool']) assert.equal(legalBasisFor(id, 'vi'), null);
});

test('a tool entry can feed its own basis through `legal`; an entry without a valid date is ignored', () => {
  const extra = { verifiedAt: '2026-10-15', items: [{ label: { vi: 'Biểu giá', en: 'Tariff' }, value: { vi: '5 bậc', en: '5 tiers' }, doc: 'QĐ 1/2026/QĐ-BCT' }] };
  const b = legalBasisFor('electric', 'vi', extra);
  assert.deepEqual(b, { verifiedAt: '15/10/2026', items: [{ label: 'Biểu giá', value: '5 bậc', doc: 'QĐ 1/2026/QĐ-BCT' }] });
  assert.equal(legalBasisFor('electric', 'vi', { items: extra.items }), null);
  assert.equal(legalBasisFor('electric', 'vi', { verifiedAt: 'soon', items: extra.items }), null);
  // Two sources: the older check date is the one shown.
  assert.equal(legalBasisFor('salary', 'vi', extra).verifiedAt, '15/10/2026');
});

test('/van-ban-moi lists only documents the watcher flagged as touching the calculators', () => {
  const shown = impactItems(UPDATES.items);
  assert.ok(shown.length > 0 && shown.length < UPDATES.items.length);
  assert.ok(shown.every((i) => i.impact === true));
  for (const off of ['53/2026/TT-BYT', '208/2026/TT-BQP', '44/2026/TT-BYT']) assert.ok(!shown.some((i) => i.code === off), `${off} is off-topic and must not be listed`);
  for (const i of shown) for (const id of i.tools) assert.ok(getTool(id), `${i.code}: unknown tool ${id}`);
  for (const list of Object.values(TOPIC_TOOLS)) for (const id of list) assert.ok(getTool(id));
});

test('NĐ 399/2026/NĐ-CP note: old → new regional minimum wage taken from tax-vn.json, effective 01/01/2027', () => {
  const n = impactNote({ code: '399/2026/NĐ-CP' });
  const [prev, next] = TAX.regionalMinWagePeriods;
  const vn = (x) => new Intl.NumberFormat('vi-VN').format(x);
  assert.equal(n.effectiveFrom, next.from);
  assert.equal(n.effectiveFrom, '2027-01-01');
  for (const r of ['1', '2', '3', '4']) assert.ok(n.text.includes(`${vn(prev.values[r])} → ${vn(next.values[r])}`));
  assert.deepEqual(n.tools, ['salary', 'severance']);
  assert.equal(n.applied, true);
});

test('NĐ 398/2026/NĐ-CP note: 30% PIT cut for 2026 and 2027, revenue up to 10 tỷ, as coded in hkd.js', () => {
  const n = impactNote({ code: '398/2026/NĐ-CP' });
  assert.match(n.text, /không quá 10 tỷ đồng được giảm 30% số thuế TNCN/);
  assert.match(n.text, /năm 2026 và 2027/);
  assert.deepEqual(n.tools, ['hkd']);
});

test('NĐ 424/2026/NĐ-CP khoản 1 Điều 3 và khoản 1 Điều 8: 0,3% từ 01/02/2027 đến hết 31/12/2027, 0,5% từ 01/01/2028', async () => {
  assert.deepEqual(ND424_TNLD, { code: '424/2026/NĐ-CP', from: '2027-02-01', rate: 0.003, until: '2027-12-31', laterRate: 0.005, laterFrom: '2028-01-01' });
  const n = impactNote({ code: '424/2026/NĐ-CP' });
  assert.match(n.text, /Từ 01\/02\/2027 đến hết 31\/12\/2027, doanh nghiệp đóng 0,3%/);
  assert.match(n.text, /từ 01\/01\/2028 là 0,5%/);
  assert.match(n.text, /lương Net của người lao động không đổi/);
  // The salary tool picks the rate by salary month (employerTnldRate, tax-vn.json → employer.tnldPeriods):
  // the note is "applied" exactly when that function returns the decree's rates.
  const { employerTnldRate, salaryDateOptions } = await import('../src/lib/salary.js');
  assert.equal(employerTnldRate('2027-02-01'), 0.003);
  assert.equal(employerTnldRate('2028-01-01'), 0.005);
  assert.equal(n.applied, true);
  assert.match(n.text, /chọn tháng tính lương từ 02\/2027 đến 12\/2027/);
  // ...and the month it tells the reader to choose exists in the tool's select.
  assert.ok(salaryDateOptions('vi').some((o) => o.value === ND424_TNLD.from && o.tnldRate === ND424_TNLD.rate));
});

test('NĐ 424/2026/NĐ-CP điểm c, d khoản 1 Điều 3: ghi chú nêu mức 0% trong 12 tháng cho doanh nghiệp chuyển đổi từ hộ kinh doanh/HTX có 1–10 lao động (đến hết 31/12/2030) và loại trừ người giúp việc gia đình', async () => {
  const { TNLD_SPECIAL_NOTE } = await import('../src/lib/salary.js');
  const n = impactNote({ code: '424/2026/NĐ-CP' });
  assert.ok(n.text.includes(TNLD_SPECIAL_NOTE.vi));
  assert.match(TNLD_SPECIAL_NOTE.vi, /^Theo NĐ 424\/2026\/NĐ-CP, một số trường hợp có mức riêng: /);
  assert.match(TNLD_SPECIAL_NOTE.vi, /hợp tác xã hoặc chuyển đổi từ hộ kinh doanh trong giai đoạn 01\/02\/2027–31\/12\/2030/);
  assert.match(TNLD_SPECIAL_NOTE.vi, /từ 1 đến 10 người lao động/);
  assert.match(TNLD_SPECIAL_NOTE.vi, /đóng 0% trong 12 tháng/);
  assert.match(TNLD_SPECIAL_NOTE.vi, /người giúp việc gia đình/);
  assert.match(TNLD_SPECIAL_NOTE.en, /0% for 12 months/);
});

test('a flagged document the site has not checked gets no invented summary, only the tools of its topics', () => {
  assert.equal(impactNote({ code: '28/2026/TT-BNV' }), null);
  assert.equal(impactNote({ code: '' }), null);
  const [x] = impactItems([{ code: '999/2026/TT-BTC', impact: true, topics: ['thue', 'bieumau'] }]);
  assert.equal(x.note, null);
  assert.deepEqual(x.tools, TOPIC_TOOLS.thue);
});
