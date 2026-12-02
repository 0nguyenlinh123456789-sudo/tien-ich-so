import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hkdTax, SECTORS, HKD_VAT_CUT, vatCutForYear, taxYears, defaultTaxYear, THRESHOLD } from '../src/lib/hkd.js';
import { VAT_CUT_UNTIL } from '../src/lib/vat.js';
import { BUSINESS_EXAMPLES, findBusiness, getBusiness, hkdDuties, fold } from '../src/lib/hkd-guide.js';
const { buildRecordContent } = await import('../src/lib/seo-content.js');

const sector = (id) => SECTORS.find((s) => s.id === id);

// ---- hkd-2: giảm 20% mức tỷ lệ % GTGT, theo năm ----
test('NĐ 174/2025/NĐ-CP Đ1 k2 điểm b (hiệu lực 01/7/2025 – 31/12/2026): quán ăn 2 tỷ năm 2026 có xuất hóa đơn → GTGT 3% giảm 20% còn 48tr, tổng 58,5tr', () => {
  const r = hkdTax(2_000_000_000, 'production', 0, { year: 2026, vatCut: true });
  assert.equal(HKD_VAT_CUT, 0.2);
  assert.equal(r.vatBefore, 60_000_000);
  assert.equal(r.vatCutAmt, 12_000_000);
  assert.equal(r.vat, 48_000_000);
  assert.ok(Math.abs(r.vatRate - 0.024) < 1e-12);
  assert.equal(r.pit, 10_500_000);
  assert.equal(r.total, 58_500_000);
  assert.equal(r.quarterly, 58_500_000 / 4);
});

test('NĐ 174/2025/NĐ-CP Đ1 k2 điểm b: không tích ô giảm thì GTGT giữ tỷ lệ gốc (mặc định), nhưng báo còn có thể giảm', () => {
  const r = hkdTax(2_000_000_000, 'production', 0, { year: 2026 });
  assert.equal(r.vat, 60_000_000);
  assert.equal(r.vatCutAmt, 0);
  assert.equal(r.vatCutAvailable, true);
  assert.equal(r.total, 70_500_000);
});

test('NĐ 174/2025/NĐ-CP Đ2 k1 (hết hiệu lực sau 31/12/2026): năm 2027 không còn giảm GTGT dù tích ô, vẫn giảm 30% TNCN (NQ 43/2026/QH16)', () => {
  assert.equal(VAT_CUT_UNTIL.getFullYear(), 2026);
  assert.equal(vatCutForYear(2026), 0.2);
  assert.equal(vatCutForYear(2027), 0);
  assert.equal(vatCutForYear(2025), 0); // công cụ không tính năm 2025 (chỉ giảm nửa năm)
  const r = hkdTax(2_000_000_000, 'production', 0, { year: 2027, vatCut: true });
  assert.equal(r.vat, 60_000_000);
  assert.equal(r.vatCutAvailable, false);
  assert.equal(r.pit, 10_500_000);
});

test('NĐ 174/2025/NĐ-CP Đ1 k1 điểm a + Phụ lục I mã 68 (kinh doanh bất động sản bị loại trừ): cho thuê nhà không được giảm GTGT', () => {
  const r = hkdTax(2_000_000_000, 'rent', 0, { year: 2026, vatCut: true });
  assert.equal(r.vat, 100_000_000);
  assert.equal(r.vatCutAvailable, false);
});

test('NĐ 174/2025/NĐ-CP Đ1 k1 (chỉ nhóm đang chịu thuế suất 10%): nhóm "kinh doanh khác" 2% (hàng 5%, Phụ lục I TT 69/2025/TT-BTC mục 4) không được giảm', () => {
  const r = hkdTax(2_000_000_000, 'other', 0, { year: 2026, vatCut: true });
  assert.equal(r.vat, 40_000_000);
  assert.equal(r.vatCutAmt, 0);
});

test('doanh thu ≤ 1 tỷ: miễn thuế, các trường GTGT mới đều bằng 0', () => {
  const r = hkdTax(THRESHOLD, 'production', 0, { year: 2026, vatCut: true });
  assert.equal(r.exempt, true);
  assert.equal(r.vat + r.vatBefore + r.vatCutAmt + r.quarterly, 0);
});

test('năm tính thuế: 2026, 2027; sau 2027 thêm năm hiện tại và mặc định là năm hiện tại (không còn mức giảm nào)', () => {
  assert.deepEqual(taxYears(new Date(2026, 11, 2)), [2026, 2027]);
  assert.equal(defaultTaxYear(new Date(2026, 11, 2)), 2026);
  assert.equal(defaultTaxYear(new Date(2027, 0, 1)), 2027);
  assert.deepEqual(taxYears(new Date(2028, 5, 1)), [2026, 2027, 2028]);
  assert.equal(defaultTaxYear(new Date(2028, 5, 1)), 2028);
  assert.equal(defaultTaxYear(new Date(2025, 5, 1)), 2026);
  assert.equal(defaultTaxYear(new Date('x')), 2026);
  const r = hkdTax(2_000_000_000, 'goods', 0, { year: 2028, vatCut: true });
  assert.equal(r.vat, 20_000_000);
  assert.equal(r.pit, 5_000_000);
});

// ---- Tỷ lệ theo nhóm ngành ----
test('TT 69/2025/TT-BTC Phụ lục I (hiệu lực 01/7/2025) + Luật GTGT 48/2024/QH15 Đ12 k2 điểm b: tỷ lệ GTGT 1% hàng hóa, 5% dịch vụ, 3% sản xuất – vận tải – ăn uống, 2% khác, 5% cho thuê nhà', () => {
  assert.equal(sector('goods').vat, 0.01);
  assert.equal(sector('service').vat, 0.05);
  assert.equal(sector('production').vat, 0.03);
  assert.equal(sector('other').vat, 0.02);
  assert.equal(sector('rent').vat, 0.05);
  assert.equal(sector('rent').vatEst, undefined); // mục 2 điểm o: không còn là ước tính
});

test('Luật Thuế TNCN 109/2025/QH15 Đ7 k3, k4 (áp dụng kỳ tính thuế 2026): thuế suất TNCN 0,5% hàng hóa, 2% dịch vụ, 1,5% sản xuất, 5% cho thuê tài sản – đại lý, 5% nội dung số, 1% khác, 5% cho thuê BĐS', () => {
  assert.equal(sector('goods').pit, 0.005);
  assert.equal(sector('service').pit, 0.02);
  assert.equal(sector('production').pit, 0.015);
  assert.equal(sector('agency').pit, 0.05);
  assert.equal(sector('digital').pit, 0.05);
  assert.equal(sector('other').pit, 0.01);
  assert.equal(sector('rent').pit, 0.05);
});

// ---- hkd-3: tra nhóm ngành theo tên nghề ----
test('TT 69/2025/TT-BTC Phụ lục I mục 3 điểm đ (hiệu lực 01/7/2025): quán ăn, quán cà phê → nhóm 3% GTGT / 1,5% TNCN', () => {
  for (const q of ['quán ăn', 'quan an', 'cà phê', 'Trà sữa', 'nhà hàng', 'an uong']) {
    const hit = findBusiness(q)[0];
    assert.equal(hit?.id, 'an-uong', q);
  }
  const s = sector(getBusiness('an-uong').sector);
  assert.equal(s.vat, 0.03);
  assert.equal(s.pit, 0.015);
  assert.match(getBusiness('an-uong').cite, /mục 3 điểm đ/);
});

test('TT 69/2025/TT-BTC Phụ lục I mục 1 điểm a (hiệu lực 01/7/2025): tạp hóa, bán lẻ, bán hàng online → nhóm 1% / 0,5%', () => {
  assert.equal(findBusiness('tạp hóa')[0].id, 'tap-hoa');
  assert.equal(findBusiness('bán hàng online')[0].id, 'ban-online');
  for (const id of ['tap-hoa', 'ban-online']) assert.equal(getBusiness(id).sector, 'goods');
});

test('TT 69/2025/TT-BTC Phụ lục I mục 2 điểm o + Luật 109/2025/QH15 Đ7 k4: cho thuê nhà → nhóm cho thuê bất động sản 5% / 5%; homestay, nhà nghỉ là lưu trú (mục 2 điểm a) 5% / 2%', () => {
  assert.equal(findBusiness('cho thuê nhà')[0].id, 'cho-thue-nha');
  assert.equal(getBusiness('cho-thue-nha').sector, 'rent');
  assert.equal(findBusiness('homestay')[0].id, 'luu-tru');
  assert.equal(getBusiness('luu-tru').sector, 'service');
});

test('TT 69/2025/TT-BTC Phụ lục I: cắt tóc, may đo, giặt là (mục 2 điểm i) → dịch vụ 5%; sửa xe máy (mục 3 điểm e), vận tải (mục 3 điểm c) → 3%; xây dựng có/không bao thầu vật liệu (mục 3 điểm g / mục 2 điểm n)', () => {
  assert.equal(findBusiness('cắt tóc')[0].sector, 'service');
  assert.equal(findBusiness('giặt là')[0].sector, 'service');
  assert.equal(findBusiness('sửa xe máy')[0].sector, 'production');
  assert.equal(findBusiness('taxi')[0].sector, 'production');
  assert.equal(getBusiness('xay-dung-co-vat-tu').sector, 'production');
  assert.equal(getBusiness('xay-dung-nhan-cong').sector, 'service');
});

test('NĐ 68/2026/NĐ-CP Đ8 k7 (hiệu lực 05/3/2026): đại lý bảo hiểm, xổ số, đa cấp do doanh nghiệp khai thay → không gán nhóm để tự tính', () => {
  const b = findBusiness('đại lý bảo hiểm')[0];
  assert.equal(b.id, 'dai-ly-bao-hiem');
  assert.equal(b.sector, null);
  assert.ok(b.note.vi.includes('khai thay'));
});

test('danh mục nghề: mọi mục có căn cứ, nhóm ngành hợp lệ, id không trùng; tìm kiếm không dấu, gõ rỗng trả nghề phổ biến, gõ lạ trả rỗng', () => {
  const ids = new Set();
  for (const b of BUSINESS_EXAMPLES) {
    assert.ok(!ids.has(b.id), b.id); ids.add(b.id);
    assert.ok(b.vi && b.en && b.cite, b.id);
    assert.ok(b.sector === null || SECTORS.some((s) => s.id === b.sector), b.id);
    assert.ok(b.sector !== null || b.note, b.id);
    assert.match(b.cite, /TT 69\/2025\/TT-BTC|NĐ 68\/2026\/NĐ-CP/, b.id);
    assert.equal(b.kw, fold(b.kw), `${b.id}: kw phải không dấu`);
  }
  const pop = findBusiness('');
  assert.ok(pop.length >= 4 && pop.every((b) => b.popular));
  assert.deepEqual(findBusiness('zzzz khong co'), []);
  assert.ok(findBusiness('a', 3).length <= 3);
  assert.equal(fold('Đồ ĂN – uống'), 'do an uong');
});

// Rà soát wave 2: các truy vấn từng gợi ý sai nhóm ngành (sai nhóm = sai tỷ lệ thuế).
test('findBusiness: khớp nguyên từ (đầu từ chỉ khi gõ ≥ 4 ký tự), truy vấn tiếng Việt không tìm trong tên tiếng Anh, bỏ phần "(trừ …)" khỏi chuỗi tìm', () => {
  const first = (q, lang) => findBusiness(q, 6, lang)[0]?.id;
  const all = (q, lang) => findBusiness(q, 6, lang).map((b) => b.id);
  // Đại lý bảo hiểm, xổ số: doanh nghiệp khai thay (khoản 7 Điều 8 NĐ 68/2026/NĐ-CP) → phải ra mục cảnh báo, không phải môi giới.
  assert.equal(first('bảo hiểm'), 'dai-ly-bao-hiem');
  assert.equal(first('bao hiem'), 'dai-ly-bao-hiem');
  assert.equal(first('xổ số'), 'dai-ly-bao-hiem');
  assert.equal(first('đa cấp'), 'dai-ly-bao-hiem');
  assert.ok(!all('bảo hiểm').includes('moi-gioi'));
  assert.ok(!all('xổ số').includes('moi-gioi'));
  assert.equal(first('môi giới'), 'moi-gioi');
  // "spa" không được khớp "shop space" của mục cho thuê nhà.
  assert.deepEqual(all('spa'), ['massage', 'dich-vu-khac']);
  assert.ok(!all('spa', 'en').includes('cho-thue-nha'));
  // Nghề chưa có trong danh mục đã đối chiếu → không gợi ý (trước đây "gia sư" ra quán ăn vì "su" khớp "sữa").
  assert.deepEqual(all('gia sư'), []);
  assert.deepEqual(all('gia su'), []);
  // Xưởng may, xưởng mộc là sản xuất (Phụ lục I TT 69/2025/TT-BTC mục 3 điểm a), không phải sửa xe ("máy móc").
  assert.equal(first('may mặc'), 'san-xuat');
  assert.deepEqual(all('mộc'), ['san-xuat']); // gõ có dấu: "mộc" không khớp "máy móc" của sửa xe, cho thuê máy móc
  assert.equal(first('moc'), 'san-xuat'); // gõ không dấu: xưởng mộc vẫn đứng đầu
  // Dấu thanh đặt kiểu cũ hay kiểu mới đều tìm được ("hoá" = "hóa").
  assert.equal(first('tạp hoá'), 'tap-hoa');
  assert.equal(first('tạp hóa'), 'tap-hoa');
  assert.equal(first('sữa'), 'an-uong'); // trà sữa, không phải "sửa chữa"
  assert.ok(!all('sữa').includes('sua-xe'));
  assert.equal(first('sửa máy tính'), 'sua-do-gia-dung');
  assert.equal(first('xưởng mộc'), 'san-xuat');
  // "nhà trọ" chỉ là lưu trú (trước đây còn ra "nội dung số" vì "nha" khớp "nhạc").
  assert.deepEqual(all('nhà trọ'), ['luu-tru']);
  assert.deepEqual(all('nha tro'), ['luu-tru']);
  // Các truy vấn vốn đúng vẫn đúng.
  for (const [q, id] of [['quán ăn', 'an-uong'], ['tạp hóa', 'tap-hoa'], ['cắt tóc', 'cat-toc'], ['sửa xe', 'sua-xe'], ['cho thuê nhà', 'cho-thue-nha'], ['bán online', 'ban-online'],
    ['quan an', 'an-uong'], ['tap hoa', 'tap-hoa'], ['cat toc', 'cat-toc'], ['sua xe', 'sua-xe'], ['cho thue nha', 'cho-thue-nha'], ['ban online', 'ban-online'],
    ['karaoke', 'massage'], ['vận tải', 'van-tai'], ['xây dựng', 'xay-dung-co-vat-tu'], ['youtube', 'noi-dung-so'], ['giữ xe', 'gui-xe']]) {
    assert.equal(first(q), id, q);
  }
  // Gõ dở một từ dài (≥ 4 ký tự) vẫn gợi ý được; từ ngắn phải trùng nguyên từ.
  assert.equal(first('kara'), 'massage');
  assert.equal(first('homest'), 'luu-tru');
  assert.deepEqual(all('kar'), []);
  // Trang tiếng Anh tìm được theo tên tiếng Anh; trang tiếng Việt thì không.
  assert.equal(first('restaurant', 'en'), 'an-uong');
  assert.equal(first('hairdressing', 'en'), 'cat-toc');
  assert.deepEqual(all('restaurant'), []);
  // Đồng hạng: mục không tự tính (sector null) đứng trước.
  const tie = findBusiness('dai ly');
  assert.equal(tie[0].id, 'dai-ly-bao-hiem');
  assert.ok(tie.some((b) => b.id === 'moi-gioi'));
});

// ---- hkd-4: việc cần làm ----
const ids = (r) => hkdDuties(r).map((x) => x.id);

test('NĐ 68/2026/NĐ-CP Đ8 k1 điểm a (sửa bởi NĐ 141/2026/NĐ-CP Đ1 k1, hiệu lực 01/01/2026): doanh thu ≤ 1 tỷ chỉ thông báo doanh thu trước 31/01 năm sau, hóa đơn điện tử không bắt buộc', () => {
  const r = hkdTax(800_000_000, 'goods', 0, { year: 2026 });
  const d = hkdDuties(r);
  assert.deepEqual(d.map((x) => x.id), ['notify', 'notify-new', 'cross', 'einvoice-optional', 'bank']);
  assert.ok(d[0].vi.includes('31/01/2027'));
  assert.equal(d[0].form, 'thong-bao-doanh-thu-hkd');
});

test('NĐ 68/2026/NĐ-CP Điều 9 khoản 1 (hiệu lực 05/3/2026; ngưỡng sửa bởi NĐ 141/2026/NĐ-CP Đ1): hộ mới ra kinh doanh 6 tháng đầu năm, doanh thu dưới ngưỡng → thông báo doanh thu đến 30/6 chậm nhất 31/7, 6 tháng cuối năm chậm nhất 31/01 năm sau', () => {
  const d = hkdDuties(hkdTax(300_000_000, 'goods', 0, { year: 2027 }));
  const x = d.find((i) => i.id === 'notify-new');
  assert.ok(x);
  assert.match(x.vi, /bắt đầu trong 6 tháng đầu năm thì thông báo doanh thu thực tế từ khi bắt đầu đến hết 30\/6 chậm nhất 31\/7\/2027/);
  assert.match(x.vi, /doanh thu 6 tháng cuối năm chậm nhất 31\/01\/2028/);
  assert.match(x.vi, /bắt đầu trong 6 tháng cuối năm thì thông báo một lần, chậm nhất 31\/01\/2028/);
  assert.match(x.en, /by 31\/7\/2027/);
  assert.match(x.cite, /Khoản 1, khoản 3 Điều 9 NĐ 68\/2026\/NĐ-CP/);
  assert.equal(x.form, 'thong-bao-doanh-thu-hkd');
  // Chỉ với hộ dưới ngưỡng, không cho thuê nhà: hộ trên 1 tỷ và hộ cho thuê bất động sản không có dòng này.
  assert.ok(!ids(hkdTax(2_000_000_000, 'goods', 0, { year: 2027 })).includes('notify-new'));
  assert.ok(!ids(hkdTax(300_000_000, 'rent', 0, { year: 2027 })).includes('notify-new'));
});

test('NĐ 141/2026/NĐ-CP Đ1 k2 (khoản 5 Điều 8 NĐ 68/2026/NĐ-CP mới, hiệu lực 01/01/2026): doanh thu trên 1 tỷ phải dùng hóa đơn điện tử; NĐ 68/2026/NĐ-CP Đ10 k1, Đ8 k3: khai theo quý, hạn ngày cuối tháng đầu quý sau', () => {
  const r = hkdTax(2_000_000_000, 'production', 0, { year: 2026 });
  const d = hkdDuties(r);
  assert.deepEqual(d.map((x) => x.id), ['einvoice', 'file', 'pit-rate', 'pit-cut', 'bank']);
  const file = d.find((x) => x.id === 'file');
  assert.ok(file.vi.includes('theo quý') && file.vi.includes('30/4, 31/7, 31/10/2026') && file.vi.includes('31/01/2027'));
  assert.equal(file.form, 'to-khai-thue-hkd');
  assert.ok(d.find((x) => x.id === 'einvoice').vi.includes('30 ngày'));
});

test('NĐ 68/2026/NĐ-CP Đ10 k1 điểm b, Đ8 k3 điểm b (hiệu lực 05/3/2026): doanh thu trên 50 tỷ khai theo tháng, hạn ngày 20 tháng sau; Đ10 k2 điểm b, Đ8 k3 điểm c: phương pháp thu nhập quyết toán trước 31/3 năm sau', () => {
  const r = hkdTax(60_000_000_000, 'goods', 50_000_000_000, { year: 2026 });
  const d = hkdDuties(r);
  assert.ok(d.find((x) => x.id === 'file').vi.includes('ngày 20'));
  const pit = d.find((x) => x.id === 'pit-income');
  assert.ok(pit.vi.includes('31/3/2027') && pit.vi.includes('02 năm'));
  assert.equal(pit.form, 'quyet-toan-tncn-hkd');
  assert.ok(ids(r).includes('pit-cut-lost'));
  assert.ok(!ids(r).includes('pit-cut'));
});

test('NĐ 398/2026/NĐ-CP Đ2 k4 điểm a, c, d (hiệu lực 29/10/2026): được giảm 30% thì kê khai Mẫu số 01; gần 10 tỷ nhắc Mẫu số 03; năm 2028 không còn mục giảm', () => {
  const a = hkdDuties(hkdTax(2_000_000_000, 'goods', 0, { year: 2027 }));
  const cut = a.find((x) => x.id === 'pit-cut');
  assert.equal(cut.form, 'giam-thue-tncn-mau-01');
  assert.ok(cut.vi.includes('Mẫu số 01') && cut.vi.includes('khai bổ sung'));
  assert.ok(ids(hkdTax(9_000_000_000, 'goods', 8_000_000_000, { year: 2026 })).includes('pit-cut-limit'));
  assert.ok(!ids(hkdTax(2_000_000_000, 'goods', 0, { year: 2028 })).includes('pit-cut'));
});

test('NĐ 174/2025/NĐ-CP Đ1 k3 điểm b, k6 (đến hết 31/12/2026): chỉ khi tính giảm GTGT mới nhắc cách ghi hóa đơn và Mẫu số 01 Phụ lục III', () => {
  assert.ok(ids(hkdTax(2_000_000_000, 'production', 0, { year: 2026, vatCut: true })).includes('vat-cut'));
  assert.ok(!ids(hkdTax(2_000_000_000, 'production', 0, { year: 2026 })).includes('vat-cut'));
  assert.ok(!ids(hkdTax(2_000_000_000, 'production', 0, { year: 2027, vatCut: true })).includes('vat-cut'));
});

test('NĐ 68/2026/NĐ-CP Đ8 k3 điểm d, đ; Đ4 k4 điểm a (hiệu lực 05/3/2026) + NĐ 398/2026/NĐ-CP Mẫu số 01: cho thuê nhà khai 01/BĐS 2 lần (31/7, 31/01) hoặc 1 lần, mức trừ 1 tỷ tính một lần, được kê khai giảm 30%', () => {
  const r = hkdTax(2_000_000_000, 'rent', 0, { year: 2026 });
  const d = hkdDuties(r);
  assert.deepEqual(d.map((x) => x.id), ['rent-file', 'rent-org', 'rent-many', 'pit-cut']);
  assert.ok(d[0].vi.includes('31/7/2026') && d[0].vi.includes('31/01/2027'));
  assert.equal(d[0].form, 'to-khai-cho-thue-bds');
  assert.equal(r.pitBefore, 50_000_000);
  assert.equal(r.pit, 35_000_000);
  assert.ok(d[3].vi.includes('6 tháng hoặc năm'));
});

test('việc cần làm: mỗi mục có căn cứ, có bản tiếng Anh, và mọi mẫu được dẫn đều có trong danh mục biểu mẫu đã xác minh', () => {
  const catalog = JSON.parse(fs.readFileSync(new URL('../src/data/official-forms.json', import.meta.url), 'utf8'));
  const known = new Map(catalog.forms.map((f) => [f.id, f]));
  const cases = [
    hkdTax(500_000_000, 'goods', 0, { year: 2026 }), hkdTax(500_000_000, 'rent', 0, { year: 2026 }),
    hkdTax(2_000_000_000, 'service', 1_900_000_000, { year: 2026, vatCut: true }), hkdTax(4_000_000_000, 'production', 3_000_000_000, { year: 2027 }),
    hkdTax(12_000_000_000, 'goods', 10_000_000_000, { year: 2026 }), hkdTax(12_000_000_000, 'rent', 0, { year: 2026 }), hkdTax(60_000_000_000, 'service', 0, { year: 2028 })
  ];
  for (const r of cases) {
    for (const x of hkdDuties(r)) {
      assert.ok(x.vi && x.en && x.cite, x.id);
      assert.match(x.cite, /(NĐ|TT) \d+\/20\d\d\//, x.id);
      if (x.form) { assert.ok(known.has(x.form), `${x.id} → ${x.form}`); assert.equal(known.get(x.form).status, 'verified'); }
    }
  }
  assert.deepEqual(hkdDuties(hkdTax(0, 'goods')), []);
});

// ---- Trang chương trình (seo-content): câu giảm GTGT tự hết sau 31/12/2026 ----
test('NĐ 174/2025/NĐ-CP Đ2 k1 (đến hết 31/12/2026): trang "doanh thu X" nêu mức giảm 20% tỷ lệ GTGT khi build năm 2026, bỏ khi build năm 2027', () => {
  const rec = { tool: 'hkd', lang: 'vi', section: 'finance', slug: 'x', params: { revenue: 2_000_000_000, sector: 'production' } };
  const a = buildRecordContent(rec, { now: new Date(2026, 11, 2) });
  const textA = a.intro.join(' ');
  assert.match(textA, /giảm 20%, còn 2,4%/);
  assert.match(textA, /NĐ 174\/2025\/NĐ-CP/);
  assert.ok(a.faq.some((f) => /hóa đơn điện tử/.test(f.q)));
  const b = buildRecordContent(rec, { now: new Date(2027, 0, 2) });
  assert.doesNotMatch(b.intro.join(' '), /174\/2025/);
  assert.match(b.intro.join(' '), /giảm 30%|đã giảm 30%/);
});
