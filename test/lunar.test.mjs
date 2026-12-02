import test from 'node:test';
import assert from 'node:assert/strict';
import {
  solarToLunar, lunarToSolar, jdFromDate, jdToDate, isValidSolarDate, daysInSolarMonth, checkSolarDate, checkLunarDate,
  solarTerm, evaluateDay, birthLunarYear, chiRelation, clashChi, ratingReason, yearsOfChi, CHI
} from '../src/lib/lunar.js';

const isTet = (d, m, y) => { const l = solarToLunar(d, m, y); return l.day === 1 && l.month === 1 && l.leap === 0; };

test('Tết 2026 = 17/02/2026', () => {
  assert.ok(isTet(17, 2, 2026));
  assert.equal(solarToLunar(17, 2, 2026).year, 2026);
  assert.ok(!isTet(16, 2, 2026));
});

test('Tết 2027 = 06/02/2027', () => {
  assert.ok(isTet(6, 2, 2027));
  assert.equal(solarToLunar(6, 2, 2027).year, 2027);
});

test('Ngày dương lịch không có thật (31/2, 30/2, 31/4, 29/2 năm thường) bị từ chối, không cộng dồn sang tháng sau', () => {
  assert.equal(isValidSolarDate(31, 2, 2026), false);
  assert.equal(isValidSolarDate(30, 2, 2028), false);
  assert.equal(isValidSolarDate(31, 4, 2026), false);
  assert.equal(isValidSolarDate(29, 2, 2028), true);
  assert.equal(isValidSolarDate(29, 2, 2100), false, '2100 không nhuận');
  assert.equal(isValidSolarDate(29, 2, 2000), true);
  assert.equal(isValidSolarDate(1.5, 2, 2026), false);
  assert.equal(daysInSolarMonth(2, 2026), 28);
  assert.deepEqual(checkSolarDate('31', '2', '2026'), { ok: false, code: 'day', days: 28 });
  assert.deepEqual(checkSolarDate('15', '12', '2026'), { ok: true, day: 15, month: 12, year: 2026 });
  assert.equal(checkSolarDate('', '2', '2026').code, 'missing');
  assert.equal(checkSolarDate('0', '2', '2026').code, 'day');
  assert.equal(checkSolarDate('1', '13', '2026').code, 'month');
  assert.equal(checkSolarDate('1', '1', '1899').code, 'year');
  assert.equal(checkSolarDate('1', '1', '2200').code, 'year');
  assert.equal(checkSolarDate('abc', '1', '2026').code, 'missing');
});

test('Ngày âm không bao giờ ra số 0: 7/5/2054 và 9/4/2062 là ngày 30 của tháng trước', () => {
  assert.deepEqual((({ day, month }) => [day, month])(solarToLunar(7, 5, 2054)), [30, 3]);
  assert.deepEqual((({ day, month }) => [day, month])(solarToLunar(9, 4, 2062)), [30, 2]);
  assert.equal(solarToLunar(8, 5, 2054).day, 1);
  for (let jd = jdFromDate(1, 1, 1900); jd <= jdFromDate(31, 12, 2199); jd += 3) {
    const s = jdToDate(jd);
    const l = solarToLunar(s.day, s.month, s.year);
    assert.ok(l.day >= 1 && l.day <= 30 && l.month >= 1 && l.month <= 12, `${s.day}/${s.month}/${s.year}`);
  }
});

test('Đổi âm → dương: khớp chiều dương → âm, tháng nhuận 6/2025, tháng thiếu không có ngày 30', () => {
  assert.deepEqual(lunarToSolar(1, 1, 2026), { day: 17, month: 2, year: 2026 });
  assert.deepEqual(lunarToSolar(15, 8, 2026), { day: 25, month: 9, year: 2026 });
  assert.deepEqual(lunarToSolar(1, 6, 2025, 1), { day: 25, month: 7, year: 2025 });
  assert.equal(lunarToSolar(1, 5, 2025, 1), null, '2025 không nhuận tháng 5');
  assert.equal(lunarToSolar(1, 6, 2026, 1), null, '2026 không có tháng nhuận');
  assert.deepEqual(lunarToSolar(29, 12, 2025), { day: 16, month: 2, year: 2026 });
  assert.equal(lunarToSolar(30, 12, 2025), null, 'tháng Chạp Ất Tỵ thiếu');
  for (let jd = jdFromDate(1, 1, 2020); jd <= jdFromDate(31, 12, 2035); jd++) {
    const s = jdToDate(jd);
    const l = solarToLunar(s.day, s.month, s.year);
    assert.deepEqual(lunarToSolar(l.day, l.month, l.year, l.leap), s, `${s.day}/${s.month}/${s.year}`);
  }
  assert.deepEqual(checkLunarDate('1', '1', '2026', false), { ok: true, solar: { day: 17, month: 2, year: 2026 } });
  assert.equal(checkLunarDate('1', '5', '2025', true).code, 'noLeap');
  assert.equal(checkLunarDate('30', '12', '2025', false).code, 'short');
  assert.equal(checkLunarDate('31', '1', '2026', false).code, 'day');
  assert.equal(checkLunarDate('1', '', '2026', false).code, 'missing');
});

test('Tiết khí theo giờ Việt Nam: năm 2026 Lập xuân 4/2, Xuân phân 20/3, Hạ chí 21/6, Thu phân 23/9, Đông chí 22/12', () => {
  const starts = (y) => {
    const out = {};
    for (let jd = jdFromDate(1, 1, y); jd <= jdFromDate(31, 12, y); jd++) {
      const t = solarTerm(jd);
      if (t.starts) { const d = jdToDate(jd); out[t.vi] = `${d.day}/${d.month}`; }
    }
    return out;
  };
  const s = starts(2026);
  assert.equal(Object.keys(s).length, 24);
  // Xuân phân 20/3 14:46 UTC, Hạ chí 21/6 08:24 UTC, Thu phân 23/9 00:05 UTC, Đông chí 21/12 20:50 UTC (22/12 03:50 giờ VN).
  assert.equal(s['Xuân phân'], '20/3');
  assert.equal(s['Hạ chí'], '21/6');
  assert.equal(s['Thu phân'], '23/9');
  assert.equal(s['Đông chí'], '22/12');
  assert.equal(s['Lập xuân'], '4/2');
  assert.equal(s['Thanh minh'], '5/4');
  assert.equal(s['Lập thu'], '7/8');
  assert.equal(s['Lập đông'], '7/11');
  // Đông chí 2025: 21/12 15:03 UTC = 22:03 giờ VN, vẫn là ngày 21/12.
  assert.equal(starts(2025)['Đông chí'], '21/12');
  const e = evaluateDay(15, 12, 2026);
  assert.equal(e.term.vi, 'Đại tuyết');
  assert.equal(e.term.starts, false);
  assert.equal(evaluateDay(22, 12, 2026).term.starts, true);
});

test('Tuổi tính theo năm âm lịch: sinh 20/1/1995 (trước Tết Ất Hợi 31/1/1995) là tuổi Giáp Tuất', () => {
  assert.deepEqual((({ day, month, year }) => [day, month, year])(solarToLunar(31, 1, 1995)), [1, 1, 1995]);
  const b = birthLunarYear(1995, 1, 20);
  assert.deepEqual(b, { lunarYear: 1994, exact: true, beforeTet: true, chi: 10, canChi: 'Giáp Tuất' });
  assert.deepEqual(birthLunarYear('1995', '2', '1'), { lunarYear: 1995, exact: true, beforeTet: false, chi: 11, canChi: 'Ất Hợi' });
  assert.deepEqual(birthLunarYear(1995, '', ''), { lunarYear: 1995, exact: false, beforeTet: false, chi: 11, canChi: 'Ất Hợi' });
  assert.equal(birthLunarYear('', '', ''), null);
  assert.deepEqual(birthLunarYear(1995, 2, 31), { error: 'date' });
  assert.deepEqual(birthLunarYear(1995, 1, ''), { error: 'date' });
  assert.deepEqual(birthLunarYear(1800, '', ''), { error: 'year' });
  assert.deepEqual(birthLunarYear('', 1, 20), { error: 'year' });
});

test('Lục xung, lục hợp, tam hợp giữa chi tuổi và chi ngày', () => {
  const idx = (name) => CHI.indexOf(name);
  for (const [a, b] of [['Tý', 'Ngọ'], ['Sửu', 'Mùi'], ['Dần', 'Thân'], ['Mão', 'Dậu'], ['Thìn', 'Tuất'], ['Tỵ', 'Hợi']]) {
    assert.equal(chiRelation(idx(a), idx(b)), 'xung', `${a}–${b}`);
    assert.equal(chiRelation(idx(b), idx(a)), 'xung', `${b}–${a}`);
    assert.equal(clashChi(idx(a)), idx(b));
    assert.equal(clashChi(idx(b)), idx(a));
  }
  for (const [a, b] of [['Tý', 'Sửu'], ['Dần', 'Hợi'], ['Mão', 'Tuất'], ['Thìn', 'Dậu'], ['Tỵ', 'Thân'], ['Ngọ', 'Mùi']]) {
    assert.equal(chiRelation(idx(a), idx(b)), 'lucHop', `${a}–${b}`);
    assert.equal(chiRelation(idx(b), idx(a)), 'lucHop', `${b}–${a}`);
  }
  for (const g of [['Thân', 'Tý', 'Thìn'], ['Dần', 'Ngọ', 'Tuất'], ['Tỵ', 'Dậu', 'Sửu'], ['Hợi', 'Mão', 'Mùi']]) {
    for (const a of g) for (const b of g) assert.equal(chiRelation(idx(a), idx(b)), a === b ? null : 'tamHop', `${a}–${b}`);
  }
  assert.equal(chiRelation(idx('Tý'), idx('Dần')), null);
  assert.deepEqual(yearsOfChi(idx('Tỵ'), 1950, 2020), [1953, 1965, 1977, 1989, 2001, 2013]);
});

test('Thẻ chi tiết ngày: tuổi xung của ngày và lý do xếp loại', () => {
  // 15/12/2026 = 7/11 âm lịch, ngày Quý Hợi, hắc đạo (Chu Tước), phạm Tam Nương.
  const e = evaluateDay(15, 12, 2026);
  assert.equal(e.canChi.day, 'Quý Hợi');
  assert.deepEqual(e.clash, { chi: 5, name: 'Tỵ', nameEn: 'Snake' });
  assert.equal(e.rating, 'bad');
  assert.equal(ratingReason(e, 'vi'), 'ngày hắc đạo (sao Chu Tước), lại phạm Tam Nương');
  // 24/12/2026: hoàng đạo, không phạm ngày kỵ → Tốt. 5/12/2026: hoàng đạo nhưng phạm Tam Nương → Bình thường.
  assert.match(ratingReason(evaluateDay(24, 12, 2026), 'vi'), /^ngày hoàng đạo \(sao .+\), không phạm ngày kỵ$/);
  const n = evaluateDay(5, 12, 2026);
  assert.equal(n.rating, 'normal');
  assert.equal(ratingReason(n, 'vi'), 'ngày hoàng đạo (sao Ngọc Đường) nhưng phạm Tam Nương');
  assert.match(ratingReason(n, 'en'), /auspicious .* but it falls on Tam Nương/);
});
