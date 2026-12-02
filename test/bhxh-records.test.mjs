import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { buildRecordContent } = await import('../src/lib/seo-content.js');
const { fmtMoney } = await import('../src/lib/format.js');

const rec = (tool, params, lang = 'vi') => ({ tool, lang, section: 'finance', slug: 'x', params });
const NOW = { now: new Date(2026, 11, 2) };
const text = (c) => c.intro.join(' ').replace(/<[^>]+>/g, '');

test('Trang BHXH một lần dưới 13 năm: giữ cách tính "từ 2014", 2 tháng lương mỗi năm (Luật BHXH 41/2024/QH15 Điều 70 k3)', () => {
  const c = buildRecordContent(rec('lumpsum', { avg: 5_000_000, years: 5 }), NOW);
  assert.match(text(c), /5 năm \(từ năm 2014 trở đi\)/);
  assert.ok(c.intro[0].includes(fmtMoney(50_000_000, 'vi')));
  assert.match(text(c), /nếu tiếp tục đóng đủ 15 năm/);
  assert.deepEqual(c.table.at(-1), ['Ước tính nhận', fmtMoney(50_000_000, 'vi')]);
});

test('Trang BHXH một lần 15 năm: không còn "từ 2014" bất khả thi, tách 13 năm × 2 + 2 năm × 1,5 và không khuyên "đóng đủ 15 năm" (Luật BHXH 41/2024/QH15 Điều 70 k1, k3)', () => {
  const c = buildRecordContent(rec('lumpsum', { avg: 5_000_000, years: 15 }), NOW);
  const t = text(c);
  assert.doesNotMatch(t, /từ năm 2014 trở đi/);
  assert.doesNotMatch(t, /nếu tiếp tục đóng đủ 15 năm/);
  assert.match(t, /13 × 2 \+ 2 × 1,5 = 29 tháng/);
  assert.ok(c.intro[0].includes(fmtMoney(145_000_000, 'vi')));
  assert.match(t, /bạn đã đủ 15 năm đóng/);
  assert.match(t, /nữ 45%, nam 40%/); // Điều 66 k1
  assert.match(t, /không áp dụng vì bạn đã đủ 15 năm/);
  assert.deepEqual(c.table.at(-1), ['Nhận nhiều nhất', fmtMoney(145_000_000, 'vi')]);
});

test('Trang BHXH một lần 20 năm: nói rõ không được rút theo diện nghỉ việc 12 tháng (Luật BHXH 41/2024/QH15 Điều 70 k1 điểm đ: "chưa đủ 20 năm")', () => {
  const c = buildRecordContent(rec('lumpsum', { avg: 5_000_000, years: 20 }), NOW);
  const t = text(c);
  assert.match(t, /Đóng đủ 20 năm thì không được rút chỉ vì đã nghỉ việc/);
  assert.doesNotMatch(t, /đủ tuổi nghỉ hưu mà chưa đủ 15 năm đóng;/);
  assert.match(t, /36,5 tháng/); // 13 × 2 + 7 × 1,5
  assert.ok(c.intro[0].includes(fmtMoney(182_500_000, 'vi')));
  assert.ok(c.faq.some((q) => /nghỉ việc 1 năm có rút một lần được không/.test(q.q) && q.a.startsWith('Không.')));
  assert.ok(c.description.length <= 156);
});

test('Trang tiền thai sản: có trường hợp chỉ bố đóng BHXH (Điều 58 k1) và BHXH tự nguyện 2.000.000 đ mỗi con (Điều 94, 95 Luật BHXH 41/2024/QH15)', () => {
  const c = buildRecordContent(rec('maternity', { avg: 10_000_000 }), NOW);
  const t = text(c);
  assert.ok(t.includes(`trợ cấp một lần ${fmtMoney(5_060_000, 'vi')} cho mỗi con (khoản 1 Điều 58`));
  assert.ok(t.includes(`${fmtMoney(2_000_000, 'vi')} cho mỗi con (Điều 94, 95)`));
  assert.ok(c.table.some((r) => r[0].startsWith('Chỉ bố đóng BHXH') && r[1] === fmtMoney(5_060_000, 'vi')));
  assert.ok(c.faq.some((q) => /Vợ không đóng BHXH/.test(q.q)));
});

test('Trang BMI: nói rõ ngưỡng chỉ dành cho người từ 19 tuổi', () => {
  const vi = buildRecordContent({ tool: 'bmi', lang: 'vi', section: 'life', slug: 'x', params: { h: 140, w: 35 } });
  assert.match(text(vi), /dành cho người từ 19 tuổi/);
  assert.ok(vi.faq.some((q) => /Trẻ em cao 140cm nặng 35kg/.test(q.q)));
  const en = buildRecordContent({ tool: 'bmi', lang: 'en', section: 'life', slug: 'x', params: { h: 140, w: 35 } });
  assert.match(text(en), /adults aged 19 and over/);
});
