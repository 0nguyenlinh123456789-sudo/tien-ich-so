import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createIndex, lookup, norm, provinceWards, provinceSlug, parseAddress } from '../src/lib/admin-lookup.js';

const data = JSON.parse(readFileSync(new URL('../src/data/admin-units-2025.json', import.meta.url), 'utf8'));
const idx = createIndex(data);
const first = (q, o) => lookup(idx, q, o).old[0];
const names = (o) => o.to.map((w) => w.name).sort();

test('dataset matches the official totals (34 tỉnh, 3.321 xã, 63 tỉnh cũ)', () => {
  assert.equal(idx.provinces.length, 34);
  assert.equal(idx.wards.length, 3321);
  assert.equal(data.oldProvinces.length, 63);
  const hcm = idx.provinces.find((p) => p.code === 79);
  assert.equal(idx.wards.filter((w) => w.province === hcm).length, 168);
  assert.equal(idx.wards.filter((w) => w.province.code === 1).length, 126);
});

test('Bến Nghé → Phường Sài Gòn; without accents gives the same answer', () => {
  const a = first('Bến Nghé');
  assert.equal(a.name, 'Phường Bến Nghé');
  assert.equal(a.district, 'Quận 1');
  assert.deepEqual(names(a), ['Phường Sài Gòn']);
  assert.equal(first('ben nghe').i, a.i);
  assert.equal(first('p ben nghe q1').i, a.i);
});

test('a split ward lists every destination and is flagged', () => {
  const a = first('Đa Kao');
  assert.equal(a.split, true);
  assert.deepEqual(names(a), ['Phường Sài Gòn', 'Phường Tân Định']);
});

test('same-name wards in different provinces are all returned with their district', () => {
  const r = lookup(idx, 'phuong an khanh').old.filter((o) => o.name === 'Phường An Khánh');
  const where = r.map((o) => `${o.district}, ${o.oldProvince}`);
  assert.ok(where.includes('Thành phố Thủ Đức, Thành phố Hồ Chí Minh'));
  assert.ok(where.includes('Quận Ninh Kiều, Thành phố Cần Thơ'));
});

test('numbers match whole words: "phường 1 quận 3" is not "phường 12"', () => {
  const r = lookup(idx, 'phuong 1 quan 3', { limit: 50 }).old;
  assert.ok(r.length > 0);
  assert.ok(r.every((o) => o.name === 'Phường 1' && o.district === 'Quận 3'));
});

test('reverse lookup and province filter', () => {
  const sg = lookup(idx, 'Sài Gòn', { province: 79 }).current.find((w) => w.name === 'Phường Sài Gòn');
  assert.ok(sg.from.some((o) => o.name === 'Phường Bến Nghé'));
  assert.equal(lookup(idx, 'an khanh', { province: 92 }).old.every((o) => o.to.every((w) => w.province.code === 92)), true);
  const rows = provinceWards(idx, 79);
  assert.equal(rows.length, 168);
  assert.ok(rows.find((w) => w.name === 'Phường Sài Gòn').groups[0].wards.some((x) => x.name === 'Phường Đa Kao' && x.partial));
});

test('10.035 former communes + 5 island districts that became special zones whole', () => {
  assert.equal(idx.old.filter((o) => !o.wholeDistrict).length, 10035);
  assert.ok(idx.old.every((o) => o.name));
  const islands = idx.old.filter((o) => o.wholeDistrict);
  assert.equal(islands.length, 5);
  assert.ok(islands.every((o) => o.to.length === 1 && o.to[0].name.startsWith('Đặc khu')));
  assert.deepEqual(names(first('con dao')), ['Đặc khu Côn Đảo']);
});

test('a full pasted old address (TP., TP.HCM, house number, Tổ) finds the old ward', () => {
  const cases = [
    ['Phường Bến Nghé, Quận 1, TP.HCM', 'Phường Bến Nghé', 'Quận 1', ''],
    ['P. Bến Nghé, Q.1, TP.HCM', 'Phường Bến Nghé', 'Quận 1', ''],
    ['Phường Dịch Vọng Hậu, Quận Cầu Giấy, TP. Hà Nội', 'Phường Dịch Vọng Hậu', 'Quận Cầu Giấy', ''],
    ['phường Hòa Khánh Bắc, quận Liên Chiểu, TP Đà Nẵng', 'Phường Hòa Khánh Bắc', 'Quận Liên Chiểu', ''],
    ['123 Nguyễn Trãi, Phường 2, Quận 5, TP.HCM', 'Phường 2', 'Quận 5', '123 Nguyễn Trãi'],
    ['Tổ 5, phường Dịch Vọng Hậu, quận Cầu Giấy', 'Phường Dịch Vọng Hậu', 'Quận Cầu Giấy', 'Tổ 5'],
    ['xã Tân Thông Hội, huyện Củ Chi, TP.HCM', 'Xã Tân Thông Hội', 'Huyện Củ Chi', ''],
    ['Số 12, ngõ 34, đường Phương Mai, phường Phương Mai, quận Đống Đa, Hà Nội', 'Phường Phương Mai', 'Quận Đống Đa', 'Số 12, ngõ 34, đường Phương Mai'],
    ['Ấp 3, xã Tân Thông Hội, Củ Chi, TPHCM', 'Xã Tân Thông Hội', 'Huyện Củ Chi', 'Ấp 3'],
    ['123 Nguyễn Trãi Phường 2 Quận 5 TP.HCM', 'Phường 2', 'Quận 5', '123 Nguyễn Trãi'],
    ['45 Hai Bà Trưng, Bến Nghé, Quận 1', 'Phường Bến Nghé', 'Quận 1', '45 Hai Bà Trưng'],
    // Street names that are also ward names elsewhere: the context (Quận 1) decides.
    ['Lê Lợi, Bến Thành, Quận 1, TP.HCM', 'Phường Bến Thành', 'Quận 1', 'Lê Lợi'],
    ['Hai Bà Trưng, Bến Nghé, Quận 1', 'Phường Bến Nghé', 'Quận 1', 'Hai Bà Trưng'],
    ['Trần Hưng Đạo, Cầu Kho, Quận 1, TP.HCM', 'Phường Cầu Kho', 'Quận 1', 'Trần Hưng Đạo'],
    ['TT. Củ Chi, H. Củ Chi', 'Thị trấn Củ Chi', 'Huyện Củ Chi', '']
  ];
  for (const [q, name, district, street] of cases) {
    const r = lookup(idx, q);
    assert.ok(r.old.length, `no match: ${q}`);
    assert.equal(r.old[0].name, name, q);
    assert.equal(r.old[0].district, district, q);
    assert.equal(r.street, street, q);
    assert.ok(!r.relaxed && !r.district, `confirmed match expected: ${q}`);
  }
  assert.deepEqual(names(lookup(idx, 'P. Bến Nghé, Q.1, TP.HCM').old[0]), ['Phường Sài Gòn']);
});

test('the province part may be the new province, and is dropped when it does not fit', () => {
  const r = lookup(idx, 'Phường 1, TP Vũng Tàu, TP.HCM').old[0];
  assert.equal(r.name, 'Phường 1');
  assert.equal(r.district, 'Thành phố Vũng Tàu');
  assert.equal(lookup(idx, 'Phường Bến Nghé, Quận 1, Sài Gòn xưa').old[0].name, 'Phường Bến Nghé');
});

test('a street name with a real district/province never jumps to a same-name ward elsewhere', () => {
  // Street only + district: the district's former wards are listed, all in that district.
  for (const [q, district, street] of [
    ['Trần Hưng Đạo, Quận 1, TP.HCM', 'Quận 1', 'Trần Hưng Đạo'],
    ['Lê Lợi, Quận 1, TP.HCM', 'Quận 1', 'Lê Lợi'],
    ['Nguyễn Trãi, Quận 5, TP.HCM', 'Quận 5', 'Nguyễn Trãi']
  ]) {
    const r = lookup(idx, q);
    assert.equal(r.district?.name, district, q);
    assert.equal(r.street, street, q);
    assert.ok(r.old.length >= 10 && r.old.every((o) => o.district === district && o.oldProvince === 'Thành phố Hồ Chí Minh'), q);
    assert.deepEqual(r.current, [], q);
  }
  // A district that is not in the province typed: nothing, not a ward of another city.
  const r = lookup(idx, 'Phường 2, Quận 5, Hà Nội');
  assert.deepEqual([r.old.length, r.current.length], [0, 0]);
});

test('a former district name without a ward lists that district (Hai Bà Trưng, Hà Nội)', () => {
  const r = lookup(idx, 'Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội');
  assert.equal(r.district.name, 'Quận Hai Bà Trưng');
  assert.equal(r.street, 'Số 1 Đại Cồ Việt');
  assert.equal(r.relaxed, false);
  assert.ok(r.old.every((o) => o.district === 'Quận Hai Bà Trưng' && o.oldProvince === 'Thành phố Hà Nội'));
  assert.deepEqual(names(r.old.find((o) => o.name === 'Phường Bách Khoa')), ['Phường Bạch Mai']);
  // Listed in numeric order: Phường 1, 2, …, 9, 11 (not 1, 11, 12, 2).
  const q5 = lookup(idx, 'Nguyễn Trãi, Quận 5, TP.HCM').old.map((o) => o.name);
  const nums = q5.map((n) => Number(n.replace('Phường ', '')));
  assert.deepEqual(nums, [...nums].sort((x, y) => x - y));
  assert.ok(nums.indexOf(2) < nums.indexOf(11));
});

test('a bare name that is also a district is not guessed as that district without a district/province part', () => {
  // "An Phú" alone may be Phường An Phú (Thủ Đức), Xã An Phú … not only Huyện An Phú, An Giang.
  const r = lookup(idx, '12 Đường số 5, An Phú');
  assert.equal(r.district, null);
  assert.ok(new Set(r.old.map((o) => o.oldProvince)).size > 1);
  assert.equal(lookup(idx, '45 Nguyễn Huệ, Củ Chi, TP.HCM').district.name, 'Huyện Củ Chi');
  assert.equal(lookup(idx, 'Tổ 2, Huyện Củ Chi').district.name, 'Huyện Củ Chi');
  assert.equal(lookup(idx, 'Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội').district.name, 'Quận Hai Bà Trưng');
});

test('ignored address parts and new-ward-only matches are flagged as relaxed', () => {
  const a = lookup(idx, 'Phường Bến Nghé, Quận 1, Sài Gòn xưa');
  assert.equal(a.old[0].name, 'Phường Bến Nghé');
  assert.equal(a.relaxed, true);
  // "Sài Gòn" as the city part means TP.HCM: a confirmed match.
  const b = lookup(idx, 'P. Bến Nghé, Q.1, Sài Gòn');
  assert.equal(b.old[0].name, 'Phường Bến Nghé');
  assert.equal(b.relaxed, false);
  // No ward word, and only a new ward's name matched.
  const c = lookup(idx, '12 Lê Lợi, Sài Gòn, TP.HCM');
  assert.deepEqual(c.old, []);
  assert.equal(c.current[0].name, 'Phường Sài Gòn');
  assert.equal(c.relaxed, true);
  // The plain word search is unchanged and never relaxed.
  assert.equal(lookup(idx, 'Bến Nghé').relaxed, false);
});

test('parseAddress keeps accented street names apart from ward keywords', () => {
  const [c] = parseAddress('12 Xa lộ Hà Nội, phường Thảo Điền, TP Thủ Đức');
  assert.equal(c.street, '12 Xa lộ Hà Nội');
  assert.deepEqual(c.name, ['thao', 'dien']);
  assert.deepEqual(c.ctx, [['thu', 'duc']]);
  // "Ngô Quyền" / "Tô Hiệu" are ward names, not "ngõ" / "tổ" noise.
  assert.ok(lookup(idx, 'Ngô Quyền').old.some((o) => o.name === 'Phường Ngô Quyền'));
  assert.equal(parseAddress('Tô Hiệu, Sơn La')[0].street, '');
  // Plain word search still wins when it finds something (typeahead keeps its old results).
  assert.equal(lookup(idx, 'phuong 1 quan 3').street, '');
});

test('helpers', () => {
  assert.equal(norm('Phường 01, Q.Bình Thạnh'), 'phuong 1 q binh thanh');
  assert.equal(provinceSlug({ short: 'Hồ Chí Minh' }), 'phuong-xa-moi-sau-sap-nhap-ho-chi-minh');
  assert.deepEqual(lookup(idx, 'a').old, []);
});
