// Ngày nghỉ lễ, Tết hưởng nguyên lương của người lao động – dùng chung cho Lịch nghỉ lễ và Đếm ngược.
// - Điều 112 khoản 1 Bộ luật Lao động 2019 (45/2019/QH14): 11 ngày (bảng dưới, trừ Ngày Văn hóa).
// - Điều 2 khoản 1 Nghị quyết 28/2026/QH16 (Quốc hội thông qua 24/4/2026; Điều 13 khoản 1: hiệu lực 01/7/2026):
//   "Ngày 24 tháng 11 hằng năm là Ngày Văn hóa Việt Nam; người lao động được nghỉ làm việc và hưởng nguyên lương."
// - Lịch Tết và Quốc khánh 2027 cho khu vực công: Thông báo 11483/TB-BNV. Cập nhật HOLIDAY_YEAR + holidayList khi có thông báo mới.
import { solarToLunar } from './lunar.js';

export const CULTURE_DAY = { month: 11, day: 24, since: '2026-07-01' };

export const PAID_HOLIDAY_DAYS = [
  { key: 'newyear', vi: 'Tết Dương lịch', en: "New Year's Day", days: 1, basis: 'Điều 112 BLLĐ 2019' },
  { key: 'tet', vi: 'Tết Âm lịch', en: 'Lunar New Year', days: 5, basis: 'Điều 112 BLLĐ 2019' },
  { key: 'hung', vi: 'Giỗ Tổ Hùng Vương', en: 'Hung Kings Festival', days: 1, basis: 'Điều 112 BLLĐ 2019' },
  { key: '30-4', vi: 'Ngày Chiến thắng 30/4', en: 'Reunification Day', days: 1, basis: 'Điều 112 BLLĐ 2019' },
  { key: '1-5', vi: 'Quốc tế Lao động 1/5', en: 'Labour Day', days: 1, basis: 'Điều 112 BLLĐ 2019' },
  { key: 'national', vi: 'Quốc khánh 2/9', en: 'National Day', days: 2, basis: 'Điều 112 BLLĐ 2019' },
  { key: 'culture', vi: 'Ngày Văn hóa Việt Nam 24/11', en: 'Vietnam Culture Day', days: 1, basis: 'Điều 2 khoản 1 NQ 28/2026/QH16', since: CULTURE_DAY.since }
];

/** Paid public-holiday days in a calendar year (11 before 2026, 12 from 2026). */
export function paidHolidayTotal(year) {
  return PAID_HOLIDAY_DAYS.filter((h) => !h.since || year >= Number(h.since.slice(0, 4))).reduce((s, h) => s + h.days, 0);
}

const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Giỗ Tổ Hùng Vương = 10/3 âm lịch of year y, as YYYY-MM-DD. */
export function hungKingsDay(y) {
  for (let k = 0; k < 120; k++) {
    const d = new Date(y, 2, 1 + k);
    const l = solarToLunar(d.getDate(), d.getMonth() + 1, d.getFullYear());
    if (l.day === 10 && l.month === 3 && !l.leap) return iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
  }
  return '';
}

export const HOLIDAY_YEAR = 2027;

/** Holidays of HOLIDAY_YEAR in date order (the timeline relies on this order). */
export function holidayList(vi = true) {
  const Y = HOLIDAY_YEAR;
  const hung = hungKingsDay(Y);
  return [
    { name: vi ? 'Tết Dương lịch' : 'New Year', from: `${Y}-01-01`, to: `${Y}-01-01`, note: vi ? '1 ngày (Điều 112 BLLĐ).' : '1 day.' },
    { name: vi ? 'Tết Nguyên đán Đinh Mùi' : 'Lunar New Year', from: `${Y}-02-04`, to: `${Y}-02-10`, note: vi ? '7 ngày liên tục cho cán bộ, công chức, viên chức (Thông báo 11483/TB-BNV). Doanh nghiệp tự chọn lịch nhưng phải bảo đảm đủ 5 ngày nghỉ Tết.' : '7 days for the public sector; companies choose their own schedule (min. 5 days).' },
    { name: vi ? 'Giỗ Tổ Hùng Vương (10/3 âm lịch)' : 'Hung Kings Festival', from: hung, to: hung, note: vi ? '1 ngày.' : '1 day.' },
    { name: vi ? 'Ngày Giải phóng miền Nam' : 'Reunification Day', from: `${Y}-04-30`, to: `${Y}-04-30`, note: vi ? '1 ngày.' : '1 day.' },
    { name: vi ? 'Quốc tế Lao động' : 'Labour Day', from: `${Y}-05-01`, to: `${Y}-05-01`, note: vi ? '1 ngày; trùng ngày nghỉ hằng tuần thì được nghỉ bù vào ngày làm việc kế tiếp.' : '1 day.' },
    { name: vi ? 'Quốc khánh' : 'National Day', from: `${Y}-09-02`, to: `${Y}-09-05`, note: vi ? 'Công chức, viên chức nghỉ 4 ngày liên tục từ thứ Năm 2/9 đến hết Chủ nhật 5/9/2027 (2 ngày lễ 2/9, 3/9 + 2 ngày nghỉ hằng tuần – Thông báo 11483/TB-BNV). Doanh nghiệp: nghỉ 2/9 và 1/9 hoặc 3/9 theo thông báo của công ty.' : 'Public sector: 4 days, Thu 2 Sep – Sun 5 Sep 2027. Companies: 2 Sep plus 1 or 3 Sep.' },
    { name: vi ? 'Ngày Văn hóa Việt Nam' : 'Vietnam Culture Day', from: iso(Y, CULTURE_DAY.month, CULTURE_DAY.day), to: iso(Y, CULTURE_DAY.month, CULTURE_DAY.day), note: vi ? '1 ngày, người lao động được nghỉ và hưởng nguyên lương (Điều 2 khoản 1 Nghị quyết 28/2026/QH16, hiệu lực 1/7/2026).' : '1 paid day off (Resolution 28/2026/QH16, Art. 2, in force from 1 Jul 2026).' }
  ];
}

// ───────── Nghỉ bù và số ngày nghỉ liên tục ("nghỉ mấy ngày") ─────────
// Điều 111 khoản 3 BLLĐ 2019 (45/2019/QH14, hiệu lực 01/01/2021): "Nếu ngày nghỉ hằng tuần trùng với ngày nghỉ lễ, tết
// quy định tại khoản 1 Điều 112 của Bộ luật này thì người lao động được nghỉ bù ngày nghỉ hằng tuần vào ngày làm việc kế tiếp."
// Điều 111 khoản 2: ngày nghỉ hằng tuần do người sử dụng lao động sắp xếp (Chủ nhật hoặc ngày khác) → kết quả phụ thuộc lịch nghỉ tuần.
// Thông báo 11483/TB-BNV ngày 09/10/2026 (theo Công văn 10065/VPCP-KGVX ngày 02/10/2026) chỉ ấn định lịch khu vực công cho
// Tết Âm lịch (04–10/02/2027: 5 ngày Tết gồm 2 ngày cuối năm + 3 ngày đầu năm, cộng 2 ngày nghỉ bù) và Quốc khánh
// (02–05/9/2027: 2/9, 3/9 + 2 ngày nghỉ hằng tuần); các dịp khác theo Bộ luật Lao động. Vì vậy 1/1, Giỗ Tổ, 30/4–1/5
// dưới đây là KẾT QUẢ TÍNH theo Điều 111, không phải lịch do thông báo ấn định (chưa có văn bản hoán đổi ngày làm việc).
// Ngày Văn hóa 24/11 không thuộc khoản 1 Điều 112 nên không áp dụng nghỉ bù theo Điều 111 khoản 3 ở đây (2027: thứ Tư).

/** Các năm đã có đủ dữ liệu ngày nghỉ (lịch Tết, Quốc khánh theo thông báo chính thức). Năm khác: không trừ ngày lễ. */
export const HOLIDAY_YEARS = [2027];

const OCCASIONS = {
  newyear: { vi: 'Tết Dương lịch', en: "New Year's Day" },
  tet: { vi: 'Tết Âm lịch', en: 'Lunar New Year (Tết)' },
  hung: { vi: 'Giỗ Tổ Hùng Vương', en: 'Hung Kings Festival' },
  '30-4': { vi: 'Ngày Chiến thắng 30/4', en: 'Reunification Day' },
  '1-5': { vi: 'Quốc tế Lao động 1/5', en: 'Labour Day' },
  national: { vi: 'Quốc khánh', en: 'National Day' },
  culture: { vi: 'Ngày Văn hóa Việt Nam', en: 'Vietnam Culture Day' }
};
export const occasionName = (key, vi = true) => (OCCASIONS[key] ? OCCASIONS[key][vi ? 'vi' : 'en'] : key);

// Ngày nghỉ lễ theo luật của từng năm. Tết và Quốc khánh ghi theo phương án khu vực công trong thông báo;
// `official` là khoảng nghỉ liên tục mà chính thông báo nêu (dùng để kiểm tra kết quả tính và gắn nhãn "theo thông báo").
const STATUTORY = {
  2027: {
    notice: 'Thông báo 11483/TB-BNV',
    days: [
      ['2027-01-01', 'newyear'],
      ['2027-02-04', 'tet'], ['2027-02-05', 'tet'], ['2027-02-06', 'tet'], ['2027-02-07', 'tet'], ['2027-02-08', 'tet'],
      [hungKingsDay(2027), 'hung'],
      ['2027-04-30', '30-4'], ['2027-05-01', '1-5'],
      ['2027-09-02', 'national'], ['2027-09-03', 'national'],
      [iso(2027, CULTURE_DAY.month, CULTURE_DAY.day), 'culture']
    ],
    official: { tet: ['2027-02-04', '2027-02-10'], national: ['2027-09-02', '2027-09-05'] }
  }
};

const toDate = (s) => new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
export const isoOf = (d) => iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
const shift = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return isoOf(d); };
const dow = (s) => toDate(s).getDay();
const normRest = (weeklyRest) => (Array.isArray(weeklyRest) && weeklyRest.length ? weeklyRest : [0, 6]);

/**
 * Days off caused by public holidays in a covered year: Map iso → { key, comp, forDate? }.
 * weeklyRest: weekdays (0 = Chủ nhật … 6 = thứ Bảy) that are the worker's weekly rest; default thứ Bảy + Chủ nhật.
 * comp = true is a nghỉ bù day (Điều 111 khoản 3): the first following day that is neither weekly rest, a holiday nor another nghỉ bù.
 * Returns an empty Map for years outside HOLIDAY_YEARS.
 */
export function holidayDaysOff(year, weeklyRest) {
  const rest = normRest(weeklyRest);
  const out = new Map();
  const data = STATUTORY[year];
  if (!data) return out;
  for (const [d, key] of data.days) out.set(d, { key, comp: false });
  for (const [d, key] of data.days) {
    if (key === 'culture' || !rest.includes(dow(d))) continue;
    let c = shift(d, 1);
    while (rest.includes(dow(c)) || out.has(c)) c = shift(c, 1);
    out.set(c, { key, comp: true, forDate: d });
  }
  return out;
}

/**
 * "Nghỉ mấy ngày": for each occasion, the unbroken run of days off (holiday + nghỉ bù + adjoining weekly rest days).
 * Occasions that share one run (30/4 and 1/5) are merged. `official` is true only when the run equals the range
 * stated in the official notice for that occasion (thứ Bảy + Chủ nhật schedule); everything else is computed.
 */
export function holidayBreaks(year = HOLIDAY_YEAR, weeklyRest) {
  const rest = normRest(weeklyRest);
  const data = STATUTORY[year];
  if (!data) return [];
  const off = holidayDaysOff(year, rest);
  const isOff = (s) => off.has(s) || rest.includes(dow(s));
  const breaks = [];
  for (const [d, key] of data.days) {
    let from = d, to = d;
    while (isOff(shift(from, -1))) from = shift(from, -1);
    while (isOff(shift(to, 1))) to = shift(to, 1);
    let b = breaks.find((x) => x.from === from && x.to === to);
    if (!b) { b = { keys: [], from, to, days: Math.round((toDate(to) - toDate(from)) / 864e5) + 1, holidays: [], comp: [] }; breaks.push(b); }
    if (!b.keys.includes(key)) b.keys.push(key);
    b.holidays.push(d);
  }
  for (const b of breaks) {
    for (const [d, v] of off) if (v.comp && d >= b.from && d <= b.to) b.comp.push(d);
    b.comp.sort();
    const o = b.keys.length === 1 && data.official[b.keys[0]];
    b.official = !!o && rest.length === 2 && rest.includes(0) && rest.includes(6) && o[0] === b.from && o[1] === b.to;
    b.notice = b.official ? data.notice : '';
  }
  return breaks;
}

/** Public holidays and nghỉ bù days (not weekly rest days) inside [fromIso, toIso], sorted: [{ date, key, comp }]. */
export function holidaysBetween(fromIso, toIso, weeklyRest) {
  const res = [];
  for (const y of HOLIDAY_YEARS) {
    if (y < Number(fromIso.slice(0, 4)) || y > Number(toIso.slice(0, 4))) continue;
    for (const [d, v] of holidayDaysOff(y, weeklyRest)) if (d >= fromIso && d <= toIso) res.push({ date: d, key: v.key, comp: v.comp });
  }
  return res.sort((a, b) => (a.date < b.date ? -1 : 1));
}

/**
 * iCalendar (RFC 5545) text with one all-day event per break, for "Thêm vào lịch". DTEND is exclusive.
 * `stamp` (YYYYMMDDTHHMMSSZ) is injectable so the output is deterministic in tests.
 */
export function holidaysIcs(year = HOLIDAY_YEAR, { vi = true, weeklyRest, stamp } = {}) {
  const compact = (s) => s.replace(/-/g, '');
  const text = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const dm = (s) => `${Number(s.slice(8, 10))}/${Number(s.slice(5, 7))}`;
  const ts = stamp || new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tien Ich So//Lich nghi le//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const b of holidayBreaks(year, weeklyRest)) {
    const name = b.keys.map((k) => occasionName(k, vi)).join(vi ? ' và ' : ' & ');
    const basis = b.official ? b.notice : (vi ? 'tính theo Điều 111 và 112 Bộ luật Lao động 2019' : 'computed under Labour Code 2019, Art. 111–112');
    const desc = vi
      ? `Ngày lễ: ${b.holidays.map(dm).join(', ')}${b.comp.length ? `; nghỉ bù: ${b.comp.map(dm).join(', ')}` : ''}. Căn cứ: ${basis}. Áp dụng cho người nghỉ thứ Bảy, Chủ nhật; doanh nghiệp theo thông báo của công ty.`
      : `Holiday dates: ${b.holidays.map(dm).join(', ')}${b.comp.length ? `; days in lieu: ${b.comp.map(dm).join(', ')}` : ''}. Basis: ${basis}. For a Saturday–Sunday weekly rest; companies follow their own notice.`;
    lines.push('BEGIN:VEVENT', `UID:nghi-le-${b.from}-${b.keys.join('-')}@tien-ich-so`, `DTSTAMP:${ts}`,
      `DTSTART;VALUE=DATE:${compact(b.from)}`, `DTEND;VALUE=DATE:${compact(shift(b.to, 1))}`,
      `SUMMARY:${text(vi ? `Nghỉ ${name} (${b.days} ngày)` : `${name} (${b.days} day${b.days > 1 ? 's' : ''} off)`)}`,
      `DESCRIPTION:${text(desc)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  // RFC 5545 §3.1: lines longer than 75 octets are folded (CRLF + space). Fold on characters, counting UTF-8 bytes.
  const fold = (line) => {
    const out = []; let cur = '', bytes = 0;
    for (const ch of line) {
      const cp = ch.codePointAt(0);
      const n = cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
      if (bytes + n > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
      cur += ch; bytes += n;
    }
    out.push(cur);
    return out.join('\r\n ');
  };
  return lines.map(fold).join('\r\n') + '\r\n';
}
