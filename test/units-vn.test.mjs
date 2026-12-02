import test from 'node:test';
import assert from 'node:assert/strict';
import { convert, UNITS, LAND_UNITS, LAND_REGIONS, GOLD_G, landEquivalents } from '../src/lib/units.js';
import { heron, quadFromDiagonal } from '../src/lib/area.js';
import { splitBill } from '../src/lib/bill-split.js';
import { currentVat } from '../src/lib/vat.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);

test('NĐ 86/2012/NĐ-CP Phụ lục IV (hiệu lực 15/12/2012): 1 lượng = 37,5 g; 1 chỉ (đồng cân) = 3,75 g; 1 phân = 0,375 g', () => {
  assert.deepEqual([GOLD_G.luong, GOLD_G.chi, GOLD_G.phan], [37.5, 3.75, 0.375]);
  near(convert('gold', 1, 'chi', 'g'), 3.75);
  near(convert('gold', 1, 'luong', 'g'), 37.5);
  near(convert('gold', 1, 'luong', 'chi'), 10);
  near(convert('gold', 1, 'chi', 'phan'), 10);
  near(convert('gold', 5, 'chi', 'luong'), 0.5);
  near(convert('gold', 1, 'kg', 'luong'), 1000 / 37.5);
  // Troy ounce = 31,1034768 g (định nghĩa quốc tế): 1 lượng ≈ 1,2057 oz t.
  near(convert('gold', 1, 'luong', 'ozt'), 37.5 / 31.1034768);
});

test('NĐ 86/2012/NĐ-CP Phụ lục III: 1 tấn = 1 000 kg; lạng 100 g, yến 10 kg, tạ 100 kg theo cách dùng hiện nay', () => {
  near(convert('weight', 1, 't', 'kg'), 1000);
  near(convert('weight', 1, 'lang', 'g'), 100);
  near(convert('weight', 1, 'kg', 'lang'), 10);
  near(convert('weight', 1, 'yen', 'kg'), 10);
  near(convert('weight', 1, 'ta', 'kg'), 100);
  near(convert('weight', 1, 't', 'ta'), 10);
  near(convert('weight', 1, 'ta', 'yen'), 10);
  near(convert('weight', 2.5, 'lang', 'kg'), 0.25);
  // Các đơn vị cũ vẫn đúng.
  near(convert('weight', 1, 'lb', 'kg'), 0.45359237);
});

test('đơn vị ruộng đất theo vùng (tập quán, UN 1966 / Savani 1955): sào Bắc Bộ 360 m², Trung Bộ 500 m², công Nam Bộ 1 000 m²; 1 mẫu = 10 sào ở cả ba vùng', () => {
  const m2 = Object.fromEntries(LAND_UNITS.map((x) => [x.key, x.m2]));
  assert.deepEqual([m2.sao_bac, m2.sao_trung, m2.cong_nam, m2.cong_lon], [360, 500, 1000, 1296]);
  assert.deepEqual([m2.mau_bac, m2.mau_trung, m2.mau_nam], [3600, 5000, 10000]);
  for (const [sao, mau] of [['sao_bac', 'mau_bac'], ['sao_trung', 'mau_trung'], ['cong_nam', 'mau_nam']]) near(convert('land', 1, mau, sao), 10);
  near(convert('land', 1, 'sao_bac', 'm2'), 360);
  near(convert('land', 1000, 'm2', 'sao_bac'), 1000 / 360);
  near(convert('land', 2, 'cong_nam', 'm2'), 2000);
  near(convert('land', 1, 'ha', 'mau_bac'), 10000 / 3600);
  near(convert('land', 1, 'ha', 'cong_nam'), 10);
  assert.equal(36 * 36, m2.cong_lon); // công tầm lớn: 12 tầm × 12 tầm, tầm 3 m
});

test('every regional land unit names its region and its m² value, so the choice is explicit in the UI', () => {
  assert.deepEqual(Object.keys(LAND_REGIONS), ['bac', 'trung', 'nam']);
  assert.equal(UNITS.land.regional, true);
  for (const x of LAND_UNITS) {
    const unit = UNITS.land.units[x.key];
    assert.ok(LAND_REGIONS[x.region], x.key);
    assert.equal(unit.region, x.region);
    assert.equal(unit.f, x.m2);
    assert.match(unit.name.vi, /(Bắc Bộ|Trung Bộ|Nam Bộ) \([\d.]+ m²\)$/);
  }
  assert.equal(UNITS.land.units.sao_bac.name.vi, 'Sào Bắc Bộ (360 m²)');
  assert.equal(UNITS.land.units.mau_nam.name.vi, 'Mẫu Nam Bộ (10.000 m²)');
  assert.equal(UNITS.land.units.mau_nam.name.en, 'Mẫu (South), 10,000 m²');
  assert.equal(UNITS.land.units.sao_bac.name.en, 'Sào (North), 360 m²');
  assert.equal(UNITS.land.units.m2.region, undefined);
  // Mỗi nhóm có cặp mặc định hợp lệ.
  for (const c of Object.values(UNITS)) for (const k of c.pair) assert.ok(c.units[k], k);
});

test('landEquivalents uses the same factors as the converter', () => {
  const r = Object.fromEntries(landEquivalents(720).map((x) => [x.key, x.value]));
  near(r.sao_bac, 2);
  near(r.sao_trung, 1.44);
  near(r.cong_nam, 0.72);
  near(r.mau_bac, 0.2);
  for (const x of landEquivalents(1234.5)) near(x.value, convert('land', 1234.5, 'm2', x.key));
  assert.ok(landEquivalents('abc').every((x) => Number.isNaN(x.value)));
});

test('heron and quadFromDiagonal: two Heron triangles on the diagonal', () => {
  near(heron(3, 4, 5), 6);
  assert.ok(Number.isNaN(heron(1, 2, 3)));
  assert.ok(Number.isNaN(heron(1, 2, 10)));
  assert.ok(Number.isNaN(heron(0, 2, 2)));
  // Hình chữ nhật 30 × 40, đường chéo 50 → 1200 m².
  const rect = quadFromDiagonal(30, 40, 30, 40, 50);
  assert.equal(rect.ok, true);
  near(rect.area, 1200, 1e-9);
  near(rect.perimeter, 140);
  // Hình vuông cạnh 10, đường chéo 10√2 → 100.
  near(quadFromDiagonal(10, 10, 10, 10, 10 * Math.SQRT2).area, 100, 1e-9);
  // Thửa không đều: tam giác (20, 15, 25) vuông = 150; tam giác (18, 12, 25) theo Heron.
  const q = quadFromDiagonal(20, 15, 18, 12, 25);
  near(q.t1, 150, 1e-9);
  near(q.t2, heron(18, 12, 25), 1e-12);
  near(q.area, q.t1 + q.t2, 1e-12);
  // Tọa độ dựng hình khớp lại đúng độ dài các cạnh; B và D nằm hai phía của AC.
  const [A, B, C, Dp] = q.points;
  const dist = (p, r) => Math.hypot(p[0] - r[0], p[1] - r[1]);
  near(dist(A, B), 20, 1e-9); near(dist(B, C), 15, 1e-9); near(dist(C, Dp), 18, 1e-9); near(dist(Dp, A), 12, 1e-9); near(dist(A, C), 25, 1e-9);
  assert.ok(B[1] > 0 && Dp[1] < 0);
});

test('quadFromDiagonal rejects measurements that cannot form the two triangles', () => {
  const a = quadFromDiagonal(20, 15, 18, 12, 40); // 20 + 15 < 40
  assert.deepEqual([a.ok, a.bad], [false, 1]);
  const b = quadFromDiagonal(20, 15, 5, 5, 25); // 5 + 5 < 25
  assert.deepEqual([b.ok, b.bad], [false, 2]);
  assert.ok(Number.isNaN(b.area));
  assert.equal(quadFromDiagonal(0, 0, 0, 0, 0).ok, false);
});

test('splitBill: VND, không số lẻ – phí phục vụ trên tiền món, VAT trên (tiền món + phí phục vụ), chia đều và làm tròn lên', () => {
  const r = splitBill({ subtotal: 1250000, servicePct: 5, vatPct: 8, people: 5, roundTo: 1000 });
  assert.deepEqual([r.service, r.vat, r.total], [62500, 105000, 1417500]);
  assert.deepEqual([r.each, r.collected, r.surplus], [284000, 1420000, 2500]);
  const exact = splitBill({ subtotal: 1250000, servicePct: 5, vatPct: 8, people: 5, roundTo: 1 });
  assert.deepEqual([exact.each, exact.surplus], [283500, 0]);
  // Hóa đơn đã gồm thuế: không cộng gì thêm.
  const plain = splitBill({ subtotal: 900000, people: 3 });
  assert.deepEqual([plain.total, plain.each, plain.surplus], [900000, 300000, 0]);
  // Không chia hết: làm tròn lên tới đồng, không bao giờ thu thiếu.
  const odd = splitBill({ subtotal: 100000, people: 3 });
  assert.deepEqual([odd.each, odd.collected, odd.surplus], [33334, 100002, 2]);
  for (const x of [r, exact, plain, odd]) for (const v of Object.values(x)) assert.ok(Number.isInteger(v), String(v));
});

test('splitBill: tip thêm không chịu phí và thuế; đầu vào xấu được kẹp lại', () => {
  const r = splitBill({ subtotal: 500000, servicePct: 10, vatPct: 10, extra: 50000, people: 4, roundTo: 10000 });
  assert.deepEqual([r.service, r.vat, r.total, r.each], [50000, 55000, 655000, 170000]);
  const bad = splitBill({ subtotal: -5, servicePct: 500, vatPct: -3, extra: 'x', people: 0, roundTo: -1 });
  assert.deepEqual([bad.subtotal, bad.service, bad.vat, bad.extra, bad.total, bad.people, bad.each], [0, 0, 0, 0, 0, 1, 0]);
  assert.equal(splitBill({ subtotal: 1000, people: 1e9 }).people, 1000);
  assert.equal(splitBill().total, 0);
  assert.equal(splitBill({ subtotal: 300000, people: 3, roundTo: 1000 }).each, 100000);
});

test('NQ 204/2025/QH15 + NĐ 174/2025/NĐ-CP (src/lib/vat.js): VAT theo ngày – 8% đến hết 31/12/2026, sau đó 10% – dùng được ngay cho chia hóa đơn', () => {
  const dec = Math.round(currentVat(new Date(2026, 11, 2)) * 100), jan = Math.round(currentVat(new Date(2027, 0, 1)) * 100);
  assert.deepEqual([dec, jan], [8, 10]);
  assert.equal(splitBill({ subtotal: 1000000, vatPct: dec }).total, 1080000);
  assert.equal(splitBill({ subtotal: 1000000, vatPct: jan }).total, 1100000);
});
