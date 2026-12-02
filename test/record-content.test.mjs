import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
const { buildRecordContent } = await import('../src/lib/seo-content.js');
const { bmiOf, healthyWeightRange, BMI_BANDS } = await import('../src/lib/bmi.js');
const { minFinalFor, LEVEL_EXAMPLES, classify, semesterAvg } = await import('../src/lib/grade-avg.js');
const { electricBill } = await import('../src/lib/electric.js');
const { fmtMoney } = await import('../src/lib/format.js');

const rec = (tool, params, lang = 'vi') => ({ tool, lang, section: 'life', slug: 'x', params });

test('BMI (WHO WPRO 2000): cân nặng hợp lý làm tròn cận dưới lên, không tự rơi vào "Thiếu cân"', () => {
  assert.deepEqual(
    (({ lo, hi }) => ({ lo, hi }))(healthyWeightRange(146)),
    { lo: 40, hi: 49 }
  );
  assert.ok(bmiOf(146, 40) >= 18.5);
  for (let h = 120; h <= 210; h++) {
    const r = healthyWeightRange(h);
    assert.ok(bmiOf(h, r.lo) >= 18.5, `${h} cm: ${r.lo} kg vẫn thiếu cân`);
    assert.ok(bmiOf(h, r.hi) < BMI_BANDS[1].max, `${h} cm: ${r.hi} kg đã thừa cân`);
  }
  assert.equal(healthyWeightRange(''), null);
  assert.equal(healthyWeightRange(NaN), null);
  assert.equal(healthyWeightRange(0), null);
});

test('Trang BMI tiếng Việt: số thập phân dùng dấu phẩy, khoảng 40–49 kg cho 146 cm', () => {
  const c = buildRecordContent(rec('bmi', { h: 146, w: 38 }));
  const text = c.intro.join(' ');
  assert.match(text, /BMI 17,8/);
  assert.match(text, /1,4 kg/);
  assert.match(text, /40–49 kg/);
  assert.doesNotMatch(text, /\d\.\d kg|BMI \d+\.\d/);
  assert.deepEqual(c.table[0], ['BMI', '17,8']);
  const en = buildRecordContent(rec('bmi', { h: 146, w: 38 }, 'en'));
  assert.match(en.intro.join(' '), /BMI is 17\.8/);
  assert.match(en.intro.join(' '), /40–49 kg/);
});

test('Trang tiền điện: thuế GTGT theo ngày (NQ 204/2025/QH15 đến 31/12/2026, sau đó 10%)', () => {
  const k = 50;
  const in2026 = buildRecordContent(rec('electric', { kwh: k }), { now: new Date(2026, 11, 2) });
  assert.ok(in2026.intro[0].includes(`<b>${fmtMoney(electricBill(k, 0.08).total, 'vi')}</b> (thuế GTGT 8%`));
  assert.ok(in2026.intro[0].includes('NQ 204/2025/QH15'));
  assert.deepEqual(in2026.table.at(-2), ['Thuế GTGT 8%', fmtMoney(electricBill(k, 0.08).tax, 'vi')]);
  const in2027 = buildRecordContent(rec('electric', { kwh: k }), { now: new Date(2027, 0, 2) });
  assert.ok(in2027.intro[0].includes(`<b>${fmtMoney(electricBill(k, 0.1).total, 'vi')}</b> (thuế GTGT 10%`));
  assert.ok(in2027.intro[0].includes(`nếu hóa đơn ghi thuế 8%`));
  assert.deepEqual(in2027.table.at(-2), ['Thuế GTGT 10%', fmtMoney(electricBill(k, 0.1).tax, 'vi')]);
  assert.ok(in2027.faq[0].a.includes('gồm thuế 10%'));
});

test('Trang phường, xã: tỉnh không sáp nhập viết hoa đầu câu "Tổng cộng"', () => {
  const c = buildRecordContent(rec('address', { province: 1 })); // Hà Nội: không hợp với tỉnh khác
  assert.match(c.intro[0], /\. Tổng cộng \d/);
  assert.doesNotMatch(c.intro[0], /\. tổng cộng/);
});

test('TT 22/2021 Điều 9 k1: điểm cuối kỳ tối thiểu dùng chung cho trang và công cụ', () => {
  // 3 cột TX = 7, giữa kỳ 7: (21 + 14 + 3×ck) / 8 ≥ 7,95 (làm tròn lên 8,0) → 3×ck ≥ 28,6 → ck ≥ 9,6 (bước 0,1).
  assert.deepEqual(minFinalFor(3, 7, 8), { ck: 9.6, avg: 8 });
  assert.equal(semesterAvg([7, 7, 7], 7, 9.5).avg, 7.9);
  assert.equal(minFinalFor(3, 7, 5).ck, 1.6); // (35 + 3 × 1,6) / 8 = 4,975 → 5,0
  assert.equal(minFinalFor(3, 7, 4).ck, 0); // đã đạt kể cả 0 điểm
  assert.equal(minFinalFor(2, 6, 9), null); // không thể đạt
  assert.equal(minFinalFor(3, 7, 0), null);
  assert.equal(minFinalFor(3, 7, 11), null);
  assert.equal(minFinalFor(3, 7, NaN), null);
  assert.equal(minFinalFor(0, 7, 8), null);
  const page = buildRecordContent(rec('diemtb', { kind: 'target', target: 8 }));
  assert.ok(page.intro[0].includes('<b>9,6 điểm (ĐTB 8)</b>'));
});

test('TT 22/2021 Điều 9 k2: bộ điểm ví dụ của trang học lực xếp đúng mức', () => {
  assert.equal(classify(LEVEL_EXAMPLES[3]).level, 3);
  assert.equal(classify(LEVEL_EXAMPLES[2]).level, 2);
  assert.equal(classify(LEVEL_EXAMPLES[1]).level, 1);
  for (const lv of [1, 2, 3]) assert.equal(LEVEL_EXAMPLES[lv].length, 9);
});

test('Tiêu đề trang thuế hộ kinh doanh ≤ 62 ký tự', () => {
  const dir = new URL('../src/data/published/finance/', import.meta.url);
  const files = readdirSync(dir).filter((f) => f.startsWith('thue-ho-kinh-doanh-') && f.endsWith('.json'));
  assert.ok(files.length > 0);
  for (const f of files) {
    const r = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
    assert.ok(r.title.length <= 62, `${f}: ${r.title.length} ký tự`);
  }
});
