import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { numerologyProfile, lifePathWorking, workingText, reduceSteps, nameNumbers, nameChart, combineCharts } from '../src/lib/numerology.js';

const DATA = JSON.parse(readFileSync(new URL('../src/data/numerology.json', import.meta.url), 'utf8'));

const now = new Date(2026, 11, 1); // 1/12/2026

test('Tháng cá nhân hiện tại tính theo năm hiện tại, không theo năm đang xem', () => {
  const a = numerologyProfile({ day: 15, month: 8, year: 1995, targetYear: 2027, now });
  assert.equal(a.personalYear, 7);
  assert.equal(a.personalMonth, 9);
  assert.deepEqual(a.personalMonthOf, { month: 12, year: 2026 });
  const b = numerologyProfile({ day: 15, month: 8, year: 1995, targetYear: 2026, now });
  assert.equal(b.personalYear, 6);
  assert.equal(b.personalMonth, 9);
});

test('Tháng cá nhân: 19/8/1995 vào tháng 12/2026 là 4 dù xem năm 2027', () => {
  assert.equal(numerologyProfile({ day: 19, month: 8, year: 1995, targetYear: 2027, now }).personalMonth, 4);
  assert.equal(numerologyProfile({ day: 19, month: 8, year: 1995, targetYear: 2026, now }).personalMonth, 4);
});

test('Con số chủ đạo kèm phép cộng: 15/3/1990 = 1+5+3+1+9+9+0 = 28 → 10 → 1; cách đọc Phillips giữ số 10', () => {
  const w = lifePathWorking(15, 3, 1990);
  assert.deepEqual(w.digits, [1, 5, 3, 1, 9, 9, 0]);
  assert.equal(w.total, 28);
  assert.deepEqual(w.steps, [28, 10, 1]);
  assert.equal(w.value, 1);
  assert.deepEqual(w.alt, { value: 10, label: '10', steps: [28, 10] });
  assert.equal(w.differs, true);
  assert.equal(workingText(w.digits, w.steps), '1 + 5 + 3 + 1 + 9 + 9 + 0 = 28 → 2 + 8 = 10 → 1 + 0 = 1');
  // 9/9/1999: tổng 46 → 10 → 1 (cách kia: 10).
  const x = lifePathWorking(9, 9, 1999);
  assert.deepEqual([x.total, x.value, x.alt.value], [46, 1, 10]);
  // Giá trị luôn trùng lifePath của hồ sơ.
  for (const [d, m, y] of [[15, 3, 1990], [9, 9, 1999], [29, 1, 1970], [2, 2, 1980], [6, 9, 1980], [1, 1, 2000], [31, 12, 1999]]) {
    assert.equal(lifePathWorking(d, m, y).value, numerologyProfile({ day: d, month: m, year: y, now }).lifePath, `${d}/${m}/${y}`);
  }
});

test('Hai quy ước chỉ khác nhau ở 1 ↔ 10 và 33 ↔ 6; 11 và 22 đọc như nhau (22 viết 22/4)', () => {
  const eleven = lifePathWorking(29, 1, 1970); // 2+9+1+1+9+7+0 = 29 → 11
  assert.deepEqual([eleven.total, eleven.value, eleven.alt.value, eleven.differs], [29, 11, 11, false]);
  const master22 = lifePathWorking(2, 2, 1980); // 2+2+1+9+8+0 = 22
  assert.deepEqual([master22.value, master22.alt.label, master22.differs], [22, '22/4', false]);
  const master33 = lifePathWorking(6, 9, 1980); // 6+9+1+9+8+0 = 33
  assert.deepEqual([master33.value, master33.alt.value, master33.differs], [33, 6, true]);
  // Quét mọi ngày sinh 1960–2010: không có trường hợp khác nhau nào ngoài hai trường hợp trên,
  // và cách đọc Phillips luôn nằm trong 2–11 hoặc 22.
  for (let y = 1960; y <= 2010; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) {
    const w = lifePathWorking(d, m, y);
    assert.ok((w.alt.value >= 2 && w.alt.value <= 11) || w.alt.value === 22, `${d}/${m}/${y}`);
    if (w.differs) assert.ok((w.value === 1 && w.alt.value === 10) || (w.value === 33 && w.alt.value === 6), `${d}/${m}/${y}`);
  }
});

test('Phép tính các chỉ số khác và bỏ "con số may mắn" không có quy tắc', () => {
  const r = numerologyProfile({ day: 15, month: 8, year: 1995, targetYear: 2026, now });
  assert.deepEqual(r.working.birthday.steps, [15, 6]);
  assert.deepEqual(r.working.attitude, { sum: 23, steps: [23, 5] });
  assert.equal(r.attitude, 5);
  assert.deepEqual(r.working.personalYear, { day: 6, month: 8, year: 1, steps: [15, 6] });
  assert.equal(r.personalYear, 6);
  assert.deepEqual(reduceSteps(29), [29, 11]);
  assert.deepEqual(reduceSteps(29, false), [29, 11, 2]);
  assert.equal(workingText([15], [15, 6]), '15 → 1 + 5 = 6');
  assert.equal(workingText([7], [7]), '7');
  assert.equal('luckyNumbers' in r, false);
});

test('Biểu đồ tên "Nguyễn Thị Thủy": thiếu số 1, 4, 6; nhiều nhất là 5 và 7; ghép với ngày sinh 15/8/1995', () => {
  const n = nameNumbers('Nguyễn Thị Thủy');
  assert.equal(n.normalized, 'NGUYEN THI THUY');
  assert.deepEqual(n.letterCounts, { 2: 2, 3: 2, 5: 3, 7: 3, 8: 2, 9: 1 });
  const c = nameChart(n.letterCounts);
  assert.deepEqual(c.counts, { 1: 0, 2: 2, 3: 2, 4: 0, 5: 3, 6: 0, 7: 3, 8: 2, 9: 1 });
  assert.deepEqual(c.missing, [1, 4, 6]);
  assert.deepEqual(c.dominant, [5, 7]);
  assert.equal(c.max, 3);
  assert.equal(c.total, 13);
  const r = numerologyProfile({ name: 'Nguyễn Thị Thủy', day: 15, month: 8, year: 1995, now });
  assert.deepEqual(r.nameChart, c);
  // Ngày sinh có 1, 5, 8, 9; trống 2, 3, 4, 6, 7. Tên bù 2, 3, 7; còn 4 và 6 trống ở cả hai.
  assert.deepEqual(r.combined.filledByName, [2, 3, 7]);
  assert.deepEqual(r.combined.missingBoth, [4, 6]);
  assert.equal(r.combined.counts[5], 5);
  assert.deepEqual(combineCharts({}, {}).missingBoth, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(nameChart({}).dominant, []);
  const none = numerologyProfile({ day: 15, month: 8, year: 1995, now });
  assert.equal(none.nameChart, null);
  assert.equal(none.combined, null);
});

test('numerology.json: đủ lời giải cho số vắng mặt trong tên (1–9) và số cô lập (1, 3, 7, 9), hai ngôn ngữ', () => {
  for (let n = 1; n <= 9; n++) {
    for (const lang of ['vi', 'en']) {
      assert.ok(DATA.chartDigits[n].theme[lang].length > 5, `theme ${n} ${lang}`);
      assert.ok(DATA.chartDigits[n].missing[lang].length > 20, `missing ${n} ${lang}`);
    }
  }
  for (const n of [1, 3, 7, 9]) for (const lang of ['vi', 'en']) assert.ok(DATA.isolated[n][lang].length > 20, `isolated ${n} ${lang}`);
  // Năm cá nhân nêu chủ đề, không khuyên đầu tư, mua nhà, kết hôn.
  for (let n = 1; n <= 9; n++) assert.doesNotMatch(DATA.personalYear[n].vi, /đầu tư|mua nhà|kết hôn|thời điểm vàng/);
});
