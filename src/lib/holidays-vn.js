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
