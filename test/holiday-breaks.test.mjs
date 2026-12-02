import test from 'node:test';
import assert from 'node:assert/strict';
import { holidayDaysOff, holidayBreaks, holidaysBetween, holidaysIcs, HOLIDAY_YEARS, occasionName } from '../src/lib/holidays-vn.js';
import { solarToLunar } from '../src/lib/lunar.js';

const SAT_SUN = [0, 6], SUN = [0];
const brk = (rest, key) => holidayBreaks(2027, rest).find((b) => b.keys.includes(key));

test('Thông báo 11483/TB-BNV (09/10/2026): Tết Âm lịch 2027 nghỉ 04–10/02 = 5 ngày Tết (28 tháng Chạp → mùng 3) + 2 ngày nghỉ bù', () => {
  const b = brk(SAT_SUN, 'tet');
  assert.deepEqual([b.from, b.to, b.days], ['2027-02-04', '2027-02-10', 7]);
  assert.deepEqual(b.holidays, ['2027-02-04', '2027-02-05', '2027-02-06', '2027-02-07', '2027-02-08']);
  assert.deepEqual(b.comp, ['2027-02-09', '2027-02-10']);
  assert.equal(b.official, true);
  assert.match(b.notice, /11483\/TB-BNV/);
  // 04/02/2027 = 28 tháng Chạp Bính Ngọ, 06/02 = mùng 1, 10/02 = mùng 5 tháng Giêng Đinh Mùi (như thông báo ghi).
  const l = (d) => { const x = solarToLunar(d, 2, 2027); return [x.day, x.month]; };
  assert.deepEqual([l(4), l(6), l(10)], [[28, 12], [1, 1], [5, 1]]);
});

test('Thông báo 11483/TB-BNV: Quốc khánh 2027 nghỉ 02–05/9 (2/9, 3/9 + thứ Bảy, Chủ nhật), không có nghỉ bù', () => {
  const b = brk(SAT_SUN, 'national');
  assert.deepEqual([b.from, b.to, b.days, b.comp.length, b.official], ['2027-09-02', '2027-09-05', 4, 0, true]);
});

test('Điều 111 khoản 3 BLLĐ 2019 (hiệu lực 01/01/2021): 1/5/2027 trùng thứ Bảy → nghỉ bù thứ Hai 3/5; 30/4–3/5 là 4 ngày, kết quả tính chứ không phải lịch theo thông báo', () => {
  assert.equal(new Date(2027, 3, 30).getDay(), 5);
  assert.equal(new Date(2027, 4, 1).getDay(), 6);
  const b = brk(SAT_SUN, '30-4');
  assert.deepEqual(b.keys, ['30-4', '1-5']);
  assert.deepEqual([b.from, b.to, b.days], ['2027-04-30', '2027-05-03', 4]);
  assert.deepEqual(b.comp, ['2027-05-03']);
  assert.equal(b.official, false);
  assert.equal(b.notice, '');
  const off = holidayDaysOff(2027, SAT_SUN);
  assert.deepEqual(off.get('2027-05-03'), { key: '1-5', comp: true, forDate: '2027-05-01' });
});

test('Điều 111 khoản 3 BLLĐ 2019: người chỉ nghỉ Chủ nhật không có nghỉ bù dịp 30/4–1/5/2027 (nghỉ 3 ngày 30/4–2/5)', () => {
  const b = brk(SUN, '30-4');
  assert.deepEqual([b.from, b.to, b.days, b.comp.length], ['2027-04-30', '2027-05-02', 3, 0]);
  assert.equal(holidayDaysOff(2027, SUN).has('2027-05-03'), false);
  // Tết theo phương án 2 + 3 ngày: chỉ Chủ nhật 7/2 trùng ngày Tết → 1 ngày nghỉ bù (thứ Ba 9/2), không được gắn nhãn "theo thông báo".
  const t = brk(SUN, 'tet');
  assert.deepEqual([t.from, t.to, t.days, t.comp, t.official], ['2027-02-04', '2027-02-09', 6, ['2027-02-09'], false]);
});

test('Điều 112 khoản 1 BLLĐ 2019: 1/1/2027 và Giỗ Tổ 16/4/2027 đều là thứ Sáu → 3 ngày liên tục với người nghỉ thứ Bảy, Chủ nhật; 1 ngày nếu chỉ nghỉ Chủ nhật', () => {
  for (const [key, from, to] of [['newyear', '2027-01-01', '2027-01-03'], ['hung', '2027-04-16', '2027-04-18']]) {
    const b = brk(SAT_SUN, key);
    assert.deepEqual([b.from, b.to, b.days, b.comp.length, b.official], [from, to, 3, 0, false]);
    assert.equal(brk(SUN, key).days, 1);
  }
});

test('NQ 28/2026/QH16 Điều 2 khoản 1 (hiệu lực 01/7/2026): 24/11/2027 (thứ Tư) nghỉ 1 ngày; không áp nghỉ bù Điều 111 cho ngày này', () => {
  const b = brk(SAT_SUN, 'culture');
  assert.deepEqual([b.from, b.to, b.days, b.comp.length], ['2027-11-24', '2027-11-24', 1, 0]);
});

test('Điều 112 BLLĐ 2019 + NQ 28/2026/QH16: năm 2027 có 12 ngày lễ theo luật và 3 ngày nghỉ bù với người nghỉ thứ Bảy, Chủ nhật', () => {
  const off = [...holidayDaysOff(2027, SAT_SUN).values()];
  assert.equal(off.filter((x) => !x.comp).length, 12);
  assert.equal(off.filter((x) => x.comp).length, 3);
  assert.equal(holidayBreaks(2027).length, 6);
});

test('years without holiday data return nothing (callers must say holidays are not excluded)', () => {
  assert.deepEqual(HOLIDAY_YEARS, [2027]);
  assert.equal(holidayDaysOff(2026).size, 0);
  assert.equal(holidayDaysOff(2028).size, 0);
  assert.deepEqual(holidayBreaks(2028), []);
  assert.deepEqual(holidaysBetween('2026-01-01', '2026-12-31'), []);
});

test('holidaysBetween lists holiday and nghỉ bù days in range, sorted, across the year boundary', () => {
  const r = holidaysBetween('2026-12-01', '2027-02-09');
  assert.deepEqual(r.map((x) => x.date), ['2027-01-01', '2027-02-04', '2027-02-05', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09']);
  assert.deepEqual(r[r.length - 1], { date: '2027-02-09', key: 'tet', comp: true });
  assert.equal(occasionName('tet'), 'Tết Âm lịch');
  assert.equal(occasionName('national', false), 'National Day');
});

test('holidaysIcs: valid all-day events with exclusive DTEND, CRLF line ends and lines folded at 75 octets', () => {
  const ics = holidaysIcs(2027, { stamp: '20261202T000000Z' });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 6);
  assert.equal((ics.match(/END:VEVENT/g) || []).length, 6);
  // 30/4 → 3/5 inclusive = DTEND 4/5 (exclusive); Tết 4/2 → 10/2 = DTEND 11/2.
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270430\r\nDTEND;VALUE=DATE:20270504\r\n'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270204\r\nDTEND;VALUE=DATE:20270211\r\n'));
  assert.ok(!/[^\r]\n/.test(ics), 'bare LF found');
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line, 'utf8') <= 75, `line too long: ${line}`);
  const unfolded = ics.replace(/\r\n /g, '');
  assert.ok(unfolded.includes('SUMMARY:Nghỉ Ngày Chiến thắng 30/4 và Quốc tế Lao động 1/5 (4 ngày)'));
  assert.ok(unfolded.includes('nghỉ bù: 3/5'));
  assert.ok(/DESCRIPTION:[^\r]*Thông báo 11483\/TB-BNV/.test(unfolded));
  assert.equal(new Set(unfolded.match(/UID:[^\r]+/g)).size, 6);
  assert.ok(holidaysIcs(2027, { vi: false, stamp: '20261202T000000Z' }).includes('SUMMARY:National Day (4 days off)'));
});
