#!/usr/bin/env node
/**
 * Builds src/data/admin-units-2025.json (old ward → new ward after the 01/07/2025 merger) from the
 * MIT-licensed CSVs of github.com/tranngocminhhieu/vietnamadminunits (data/interim/convert_legacy_2025_simple.csv
 * and data/processed/2025_34-province-3221-ward_with_location.csv, renamed convert.csv / new.csv).
 * The CSVs are not committed; download them into an empty folder and run:
 *   node scripts/build-admin-data.mjs <folder>
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/build-admin-data.mjs <folder with convert.csv and new.csv>'); process.exit(1); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'data', 'admin-units-2025.json');

const parse = (file) => {
  const [head, ...rows] = fs.readFileSync(path.join(dir, file), 'utf8').trim().split(/\r?\n/);
  const H = head.split(',');
  return rows.map((r) => {
    const v = r.split(',');
    if (v.length !== H.length) throw new Error(`${file}: unexpected column count in ${r.slice(0, 80)}`);
    return Object.fromEntries(H.map((k, i) => [k, v[i].trim()]));
  });
};

const NEW = parse('new.csv');
const CONV = parse('convert.csv');

const provinces = [];
const pIdx = new Map();
for (const r of [...NEW].sort((a, b) => Number(a.provinceCode) - Number(b.provinceCode))) {
  if (pIdx.has(r.province)) continue;
  pIdx.set(r.province, provinces.length);
  provinces.push([r.province, r.provinceShort, Number(r.provinceCode)]);
}

const wards = [];
const wIdx = new Map();
for (const r of [...NEW].sort((a, b) => Number(a.provinceCode) - Number(b.provinceCode) || Number(a.wardCode) - Number(b.wardCode))) {
  const k = `${r.province}|${r.ward}`;
  if (wIdx.has(k)) throw new Error(`duplicate new ward ${k}`);
  wIdx.set(k, wards.length);
  wards.push([r.ward, pIdx.get(r.province)]);
}

const oldProvinces = [];
const opIdx = new Map();
const districts = [];
const dIdx = new Map();
const old = [];
const oIdx = new Map();
for (const r of [...CONV].sort((a, b) => Number(a.provinceCode) - Number(b.provinceCode) || Number(a.districtCode) - Number(b.districtCode) || Number(a.wardCode) - Number(b.wardCode))) {
  if (!opIdx.has(r.province)) { opIdx.set(r.province, oldProvinces.length); oldProvinces.push(r.province); }
  const dk = `${r.province}|${r.district}`;
  if (!dIdx.has(dk)) { dIdx.set(dk, districts.length); districts.push([r.district, opIdx.get(r.province)]); }
  const target = wIdx.get(`${r.newProvince}|${r.newWard}`);
  if (target === undefined) throw new Error(`unknown new ward ${r.newProvince}|${r.newWard}`);
  // Island districts without communes (Côn Đảo, Lý Sơn, Bạch Long Vĩ, Cồn Cỏ, Hoàng Sa) have an empty ward:
  // the whole district became a special zone, so the district itself is the former unit.
  const ok = r.ward ? String(Number(r.wardCode)) : `district:${dk}`;
  if (!oIdx.has(ok)) { oIdx.set(ok, old.length); old.push([r.ward || r.district, dIdx.get(dk), []]); }
  const row = old[oIdx.get(ok)];
  if (!row[2].includes(target)) row[2].push(target);
}

const covered = new Set(old.flatMap((o) => o[2]));
if (covered.size !== wards.length) throw new Error(`${wards.length - covered.size} new wards have no former ward`);

const data = {
  _about: 'Đơn vị hành chính cấp xã trước và sau sắp xếp (hiệu lực 01/07/2025). old[i] = [tên cũ, chỉ số districts, [chỉ số wards mới]]; nhiều chỉ số = xã/phường cũ bị chia.',
  _source: 'sapnhap.bando.com.vn và danhmuchanhchinh.gso.gov.vn (thu thập 07–08/2025) qua github.com/tranngocminhhieu/vietnamadminunits',
  _license: 'MIT License, Copyright (c) 2025 Tran Ngoc Minh Hieu',
  provinces, wards, oldProvinces, districts, old
};
fs.writeFileSync(OUT, JSON.stringify(data));
console.log(`✔ ${path.relative(ROOT, OUT)}: ${provinces.length} tỉnh mới, ${wards.length} xã/phường mới, ${oldProvinces.length} tỉnh cũ, ${districts.length} huyện cũ, ${old.filter((o) => o[0] !== districts[o[1]][0]).length} xã/phường cũ + ${old.filter((o) => o[0] === districts[o[1]][0]).length} huyện đảo không có xã, ${old.filter((o) => o[2].length > 1).length} bị chia, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
