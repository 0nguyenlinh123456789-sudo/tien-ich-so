import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createIndex, lookup, norm, provinceWards, provinceSlug } from '../src/lib/admin-lookup.js';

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

test('helpers', () => {
  assert.equal(norm('Phường 01, Q.Bình Thạnh'), 'phuong 1 q binh thanh');
  assert.equal(provinceSlug({ short: 'Hồ Chí Minh' }), 'phuong-xa-moi-sau-sap-nhap-ho-chi-minh');
  assert.deepEqual(lookup(idx, 'a').old, []);
});
