import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { activeForms, groupForms, relevantFormNews, CATEGORY_ORDER } from '../src/lib/forms-catalog.js';
import { VAT_CUT_EXCLUDED, VAT_CUT_SOURCE, VAT_CUT_UNTIL } from '../src/lib/vat.js';

const catalog = JSON.parse(fs.readFileSync(new URL('../src/data/official-forms.json', import.meta.url), 'utf8'));
const byId = new Map(catalog.forms.map((f) => [f.id, f]));

test('danh mục biểu mẫu: id không trùng; mẫu "verified" phải có số hiệu, căn cứ, ngày áp dụng và link cổng nhà nước', () => {
  assert.equal(byId.size, catalog.forms.length);
  for (const f of catalog.forms) {
    assert.match(f.id, /^[a-z0-9-]+$/);
    assert.ok(f.name && f.category && f.note && f.officialUrl, f.id);
    for (const u of [f.officialUrl, ...(f.sources || [])]) assert.match(new URL(u).hostname, /\.(gov|chinhphu)\.vn$/, `${f.id}: ${u}`);
    if (f.status === 'verified') {
      assert.ok(f.code && f.basis && f.effective && f.sources?.length, f.id);
      assert.match(f.basis, /\d+\/20\d\d\/(NĐ-CP|TT-[A-ZĐ]+)/, f.id);
    }
  }
});

test('TT 18/2026/TT-BTC Đ4 (hiệu lực 05/3/2026; mẫu 01/CNKD, 01/TKN-CNKD, 01/BĐS thay bởi TT 50/2026/TT-BTC ngày 13/5/2026): mẫu khai thuế hộ kinh doanh đúng số hiệu', () => {
  assert.equal(byId.get('to-khai-thue-hkd').code, 'Mẫu số 01/CNKD');
  assert.equal(byId.get('thong-bao-doanh-thu-hkd').code, 'Mẫu số 01/TKN-CNKD');
  assert.equal(byId.get('quyet-toan-tncn-hkd').code, 'Mẫu số 02/CNKD-TNCN-QTT');
  assert.equal(byId.get('to-khai-cho-thue-bds').code, 'Mẫu số 01/BĐS');
  assert.equal(byId.get('thong-bao-tai-khoan-hkd').code, 'Mẫu số 01/BK-STK');
  for (const id of ['to-khai-thue-hkd', 'thong-bao-doanh-thu-hkd', 'to-khai-cho-thue-bds']) {
    assert.match(byId.get(id).basis, /18\/2026\/TT-BTC/);
    assert.match(byId.get(id).basis, /50\/2026\/TT-BTC/);
    assert.equal(byId.get(id).effective, '13/05/2026');
  }
});

test('NĐ 398/2026/NĐ-CP Phụ lục (hiệu lực 29/10/2026): Mẫu số 01 kê khai giảm 30% TNCN, Mẫu số 03 điều chỉnh khi vượt 10 tỷ', () => {
  const m1 = byId.get('giam-thue-tncn-mau-01'), m3 = byId.get('giam-thue-tncn-mau-03');
  assert.deepEqual([m1.code, m3.code], ['Mẫu số 01', 'Mẫu số 03']);
  for (const f of [m1, m3]) { assert.match(f.basis, /398\/2026\/NĐ-CP/); assert.equal(f.effective, '29/10/2026'); assert.match(f.officialUrl, /docid=220138/); }
  assert.match(m1.note, /cho thuê bất động sản/);
});

test('NĐ 174/2025/NĐ-CP Đ1 k6, Đ2 k1 (01/7/2025 – 31/12/2026): Mẫu số 01 Phụ lục III chỉ hiện đến hết 31/12/2026', () => {
  const f = byId.get('giam-thue-gtgt-mau-01');
  assert.equal(f.code, 'Mẫu số 01, Phụ lục III');
  assert.equal(f.expires, '2026-12-31');
  assert.equal(new Date(f.expires + 'T00:00:00').getFullYear(), VAT_CUT_UNTIL.getFullYear());
  const has = (now) => activeForms(catalog.forms, now).some((x) => x.id === f.id);
  assert.equal(has(new Date(2026, 11, 2)), true);
  assert.equal(has(new Date(2026, 11, 31, 23, 0)), true);
  assert.equal(has(new Date(2027, 0, 1)), false);
  assert.equal(activeForms(catalog.forms, new Date(2027, 0, 1)).length, catalog.forms.length - 1);
  assert.equal(activeForms(catalog.forms, new Date('x')).length, catalog.forms.length);
});

test('nhóm biểu mẫu: thuế hộ kinh doanh đứng đầu, nhóm lạ xếp cuối, không mất mẫu nào', () => {
  const groups = groupForms(catalog.forms.filter((f) => f.status === 'verified'));
  assert.equal(groups[0].category, 'Thuế hộ kinh doanh');
  assert.ok(groups[0].forms.length >= 8);
  assert.equal(groups.reduce((n, g) => n + g.forms.length, 0), catalog.forms.filter((f) => f.status === 'verified').length);
  const g2 = groupForms([{ id: 'a', category: 'Lạ' }, { id: 'b', category: CATEGORY_ORDER[1] }, { id: 'c' }]);
  assert.deepEqual(g2.map((g) => g.category), [CATEGORY_ORDER[1], 'Lạ', 'Khác']);
  assert.deepEqual(groupForms(null), []);
});

test('tin văn bản mới: giữ văn bản thuế và biểu mẫu thuộc chủ đề thường ngày, bỏ biểu mẫu nội bộ ngành', () => {
  const items = [
    { code: '208/2026/TT-BQP', topics: ['dansu', 'bieumau'] },
    { code: '2085/QĐ-TTg', topics: ['bieumau'] },
    { code: '44/2026/TT-BYT', topics: ['bieumau'] },
    { code: '398/2026/NĐ-CP', topics: ['thue'] },
    { code: 'X/2026/TT-BNV', topics: ['baohiem', 'bieumau'] },
    { code: 'Y', topics: ['laodong'] },
    { code: 'Z' }
  ];
  assert.deepEqual(relevantFormNews(items).map((i) => i.code), ['398/2026/NĐ-CP', 'X/2026/TT-BNV']);
  assert.equal(relevantFormNews(items, 1).length, 1);
  assert.deepEqual(relevantFormNews(undefined), []);
});

test('NĐ 174/2025/NĐ-CP Đ1 k1 điểm a, b (hiệu lực 01/7/2025 – 31/12/2026): nhóm không được giảm còn 8% gồm viễn thông, tài chính – ngân hàng – chứng khoán – bảo hiểm, bất động sản, kim loại, khai khoáng (trừ than), hàng chịu thuế TTĐB (trừ xăng)', () => {
  const vi = VAT_CUT_EXCLUDED.map((g) => g.vi).join(' | ');
  for (const k of ['Viễn thông', 'tài chính, ngân hàng, chứng khoán, bảo hiểm', 'bất động sản', 'kim loại', 'khai khoáng (trừ than)', 'tiêu thụ đặc biệt (trừ xăng)']) assert.ok(vi.includes(k), k);
  assert.ok(VAT_CUT_EXCLUDED.every((g) => g.vi && g.en));
  assert.match(VAT_CUT_SOURCE, /^https:\/\/congbao\.chinhphu\.vn\/van-ban\/nghi-dinh-so-174-2025-nd-cp/);
});

test('VatTool: có lời nhắc hộ kinh doanh không cộng 8%/10% và dẫn sang công cụ thuế hộ kinh doanh', () => {
  const src = fs.readFileSync(new URL('../src/components/tools/VatTool.astro', import.meta.url), 'utf8');
  assert.match(src, /toolUrl\('hkd', lang\)/);
  assert.match(src, /không cộng 8% hay 10% vào giá bán/);
  assert.match(src, /data-cutonly/);
});
