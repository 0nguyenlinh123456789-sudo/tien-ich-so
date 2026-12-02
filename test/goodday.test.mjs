import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const lunarLib = await import('../src/lib/lunar.js');
const { evaluateDay, monthDays, dayTaboos } = lunarLib;
const { buildRecordContent } = await import('../src/lib/seo-content.js');

const CHI = { Ty: 0, Suu: 1, Dan: 2, Mao: 3, Thin: 4, Ti: 5, Ngo: 6, Mui: 7, Than: 8, Dau: 9, Tuat: 10, Hoi: 11 };
const day = (d, m, y, b) => evaluateDay(d, m, y, b);

test('Dương Công Kỵ theo Hiệp Kỷ Biện Phương Thư q.36 (楊公忌): 13/1, 11/2 … 1/7 và 29/7 … 19/12 âm lịch', () => {
  const list = [[13, 1], [11, 2], [9, 3], [7, 4], [5, 5], [3, 6], [1, 7], [29, 7], [27, 8], [25, 9], [23, 10], [21, 11], [19, 12]];
  for (const [d, m] of list) assert.ok(dayTaboos(d, m, CHI.Ty).includes('duongCongKy'), `${d}/${m}`);
  assert.ok(!dayTaboos(8, 7, CHI.Ty).includes('duongCongKy'), '8/7 là biến thể của một số lịch Việt, không có trong Hiệp Kỷ');
  assert.ok(!dayTaboos(13, 2, CHI.Ty).includes('duongCongKy'));
});

test('Nguyệt Kỵ theo Hiệp Kỷ Biện Phương Thư q.6 (月忌日): mùng 5, 14, 23; Tam Nương theo Ngọc Hạp Chánh Tông: 3, 7, 13, 18, 22, 27', () => {
  for (const d of [5, 14, 23]) assert.ok(dayTaboos(d, 4, CHI.Ty).includes('nguyetKy'));
  for (const d of [3, 7, 13, 18, 22, 27]) assert.ok(dayTaboos(d, 4, CHI.Ty).includes('tamNuong'));
  assert.deepEqual(dayTaboos(6, 4, CHI.Ty), []);
});

test('Thọ Tử (受死): tháng 1 Tuất, 2 Thìn, 3 Hợi, 4 Tỵ, 5 Tý, 6 Ngọ, 7 Sửu, 8 Mùi, 9 Dần, 10 Thân, 11 Mão, 12 Dậu', () => {
  const table = ['Tuat', 'Thin', 'Hoi', 'Ti', 'Ty', 'Ngo', 'Suu', 'Mui', 'Dan', 'Than', 'Mao', 'Dau'];
  table.forEach((c, i) => {
    assert.ok(dayTaboos(2, i + 1, CHI[c]).includes('thoTu'), `tháng ${i + 1}`);
    assert.ok(!dayTaboos(2, i + 1, (CHI[c] + 1) % 12).includes('thoTu'));
  });
});

test('Sát Chủ theo Ngọc Hạp Chánh Tông: Âm "Nhất Tỵ, nhị Tý, tam Dương…"; Dương "Giêng Tý; 2,3,7,9 Sửu; 4 Tuất; 11 Mùi; còn lại Thìn"', () => {
  const am = ['Ti', 'Ty', 'Mui', 'Mao', 'Than', 'Tuat', 'Hoi', 'Suu', 'Ngo', 'Dau', 'Dan', 'Thin'];
  const duong = ['Ty', 'Suu', 'Suu', 'Tuat', 'Thin', 'Thin', 'Suu', 'Thin', 'Suu', 'Thin', 'Mui', 'Thin'];
  am.forEach((c, i) => assert.ok(dayTaboos(2, i + 1, CHI[c]).includes('satChuAm'), `âm tháng ${i + 1}`));
  duong.forEach((c, i) => assert.ok(dayTaboos(2, i + 1, CHI[c]).includes('satChuDuong'), `dương tháng ${i + 1}`));
});

test('Tháng 12/2026: các ngày hoàng đạo phạm ngày kỵ không còn được xếp Tốt', () => {
  const d1 = day(1, 12, 2026);
  assert.deepEqual([d1.lunar.day, d1.lunar.month], [23, 10]);
  assert.ok(d1.taboos.includes('duongCongKy') && d1.taboos.includes('satChuAm'));
  assert.ok(day(8, 12, 2026).taboos.includes('satChuDuong'));
  assert.ok(day(19, 12, 2026).taboos.includes('thoTu'));
  assert.ok(day(31, 12, 2026).taboos.includes('thoTu'));
  assert.ok(day(29, 12, 2026).taboos.includes('duongCongKy'));
  for (const d of [1, 8, 19, 29, 31]) assert.notEqual(day(d, 12, 2026).rating, 'good', `${d}/12`);
  // 8/12 (Tư Mệnh), 19/12 (Ngọc Đường), 29/12 (Kim Đường) là ngày hoàng đạo nhưng phạm ngày kỵ.
  for (const d of [8, 19, 29]) assert.ok(day(d, 12, 2026).star.good);
  const e = day(24, 12, 2026);
  assert.equal(e.canChi.day, 'Nhâm Thân');
  assert.equal(e.rating, 'good');
  assert.deepEqual(monthDays(12, 2026).filter((x) => x.rating === 'good').map((x) => x.solar.day), [2, 3, 10, 12, 16, 17, 24, 25, 28]);
});

test('Phạm ngày kỵ thì tối đa là Bình thường, kể cả khi hợp tuổi bù điểm', () => {
  // 5/12/2026 = 27/10 ÂL (Tam Nương), Quý Sửu, sao Ngọc Đường; tuổi Tý (1996) lục hợp Sửu.
  const x = day(5, 12, 2026, 1996);
  assert.ok(x.star.good && x.taboos.includes('tamNuong') && x.personal === 'lucHop');
  assert.equal(x.score, 2);
  assert.equal(x.rating, 'normal');
});

test('Trang ngày tốt theo mục đích không hứa lọc riêng: h1 không có mục đích, nội dung giống trang chung', () => {
  const wedding = buildRecordContent({ tool: 'goodday', lang: 'vi', params: { month: 12, year: 2026, purpose: 'wedding' } });
  const general = buildRecordContent({ tool: 'goodday', lang: 'vi', params: { month: 12, year: 2026, purpose: 'general' } });
  assert.equal(wedding.h1, 'Ngày tốt tháng 12 năm 2026');
  assert.equal(wedding.h1, general.h1);
  assert.deepEqual(wedding.table, general.table);
  assert.match(wedding.intro.join(' '), /dùng chung cho mọi việc, kể cả cưới hỏi/);
  assert.match(wedding.intro.join(' '), /tham khảo, mang tính văn hóa/);
  assert.ok(!wedding.table.some(([k]) => /\b(8|19|29)\/12$/.test(k)));
  assert.match(wedding.intro[1], /29\/12 \(Dương Công Kỵ\)/);
});

test('Sinh trước Tết: 20/1/1995 tính tuổi Tuất (1994), nên ngày Thìn 8/12/2026 xung, ngày Tỵ 9/12/2026 không xung', () => {
  const { birthLunarYear } = lunarLib;
  const ly = birthLunarYear(1995, 1, 20).lunarYear;
  assert.equal(ly, 1994);
  assert.equal(day(8, 12, 2026).canChi.day, 'Bính Thìn');
  assert.equal(day(8, 12, 2026, ly).personal, 'xung');
  assert.equal(day(9, 12, 2026, ly).personal, null);
  // Nhập nhầm năm dương 1995 (tuổi Hợi) thì ngược lại: 9/12 (ngày Tỵ) mới xung.
  assert.equal(day(8, 12, 2026, 1995).personal, null);
  assert.equal(day(9, 12, 2026, 1995).personal, 'xung');
});

test('Hai người (cô dâu, chú rể): ngày xung tuổi một trong hai người không được xếp Tốt', () => {
  // 24/12/2026 ngày Nhâm Thân, hoàng đạo, không phạm ngày kỵ: bình thường là Tốt.
  assert.equal(day(24, 12, 2026).rating, 'good');
  // Người tuổi Dần (1998) xung ngày Thân; người tuổi Tý (1996) tam hợp với Thân.
  const x = day(24, 12, 2026, [1996, 1998]);
  assert.deepEqual(x.personals, ['tamHop', 'xung']);
  assert.equal(x.personal, 'tamHop');
  assert.equal(x.score, 1);
  assert.equal(x.rating, 'normal');
  assert.deepEqual(x.notes.filter((n) => n.who != null).map((n) => [n.key, n.who]), [['tamHop', 0], ['xungTuoi', 1]]);
  // Chỉ nhập người thứ hai: vị trí trong mảng được giữ nguyên.
  const y = day(24, 12, 2026, [null, 1998]);
  assert.deepEqual(y.personals, [null, 'xung']);
  assert.equal(y.rating, 'normal');
  // Không ngày nào trong tháng vừa xung tuổi một người vừa được xếp Tốt.
  for (const d of monthDays(12, 2026, [1994, 1999])) {
    if (d.personals.includes('xung')) assert.notEqual(d.rating, 'good', `${d.solar.day}/12`);
  }
  // Một người, kiểu gọi cũ (truyền thẳng năm): kết quả như trước.
  assert.deepEqual(day(24, 12, 2026, 1998).personals, ['xung']);
  assert.equal(day(24, 12, 2026, 1998).rating, 'normal');
});

test('Trang lịch âm ngày ghi rõ ngày kỵ', () => {
  const c = buildRecordContent({ tool: 'lunar', lang: 'vi', params: { d: 19, m: 12, y: 2026 } });
  assert.match(c.intro[1], /phạm Thọ Tử/);
  assert.ok(c.table.some(([k, v]) => k === 'Ngày kỵ' && v === 'Thọ Tử'));
});

test('Trang lịch âm ngày: tiết khí, tuổi xung, xếp loại và link sang ngày trước/sau', () => {
  const rec = { tool: 'lunar', lang: 'vi', section: 'life', slug: 'lich-am-ngay-15-thang-12-nam-2026', params: { d: 15, m: 12, y: 2026 } };
  // Trang ngày 14/12 và trang tháng 12 đã có; trang ngày 16/12 chưa có → mở công cụ với ngày điền sẵn.
  const c = buildRecordContent(rec, { recordSlugs: ['lich-am-ngay-14-thang-12-nam-2026', 'lich-am-thang-12-nam-2026'] });
  const text = c.intro.join('\n');
  assert.match(text, /Tiết khí: <b>Đại tuyết<\/b>/);
  assert.match(text, /tuổi <b>Tỵ<\/b> \(sinh các năm âm lịch 1953, 1965, 1977, 1989, 2001, 2013\)/);
  assert.match(text, /Xếp loại chung: <b>Xấu<\/b>, vì đây là ngày hắc đạo \(sao Chu Tước\), lại phạm Tam Nương/);
  assert.match(text, /href="\/doi-song\/lich-am-ngay-14-thang-12-nam-2026">← Thứ Hai 14\/12\/2026<\/a>/);
  assert.match(text, /href="\/doi-song\/lich-am-hom-nay\?d=16&amp;m=12&amp;y=2026">Thứ Tư 16\/12\/2026 →<\/a>/);
  assert.match(text, /href="\/doi-song\/lich-am-thang-12-nam-2026">Lịch âm tháng 12\/2026<\/a>/);
  assert.match(text, /href="\/van-menh\/xem-ngay-tot-xau\?month=12&amp;year=2026">Ngày tốt tháng 12\/2026<\/a>/);
  for (const k of ['Tiết khí', 'Xếp loại', 'Tuổi xung (lục xung)', 'Giờ hoàng đạo']) assert.ok(c.table.some(([key]) => key === k), k);
  assert.ok(c.faq.some((f) => /xung tuổi nào/.test(f.q) && /tuổi Tỵ/.test(f.a)));
  // Mô tả meta vẫn lấy từ hai đoạn đầu, không dính chữ của link.
  assert.ok(c.description.length <= 155 && !c.description.includes('←'));
  // Qua ranh giới tháng, năm: 31/12/2026 nối sang 1/1/2027; chưa có trang tháng thì mở công cụ ở tháng đó.
  const last = buildRecordContent({ ...rec, params: { d: 31, m: 12, y: 2026 } }, { recordSlugs: [] }).intro.join('\n');
  assert.match(last, /\?d=1&amp;m=1&amp;y=2027">Thứ Sáu 1\/1\/2027 →/);
  assert.match(last, /\?d=30&amp;m=12&amp;y=2026">← Thứ Tư 30\/12\/2026/);
  assert.match(last, /href="\/doi-song\/lich-am-hom-nay\?m=12&amp;y=2026">Lịch âm tháng 12\/2026/);
});
