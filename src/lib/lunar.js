// Vietnamese lunar calendar (algorithm by Hồ Ngọc Đức, timezone GMT+7) + can chi, hoàng đạo.

const PI = Math.PI;
const INT = Math.floor;

export const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const CHI_EN = ['Rat', 'Ox', 'Tiger', 'Cat', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
export const HOUR_RANGES = ['23h-1h', '1h-3h', '3h-5h', '5h-7h', '7h-9h', '9h-11h', '11h-13h', '13h-15h', '15h-17h', '17h-19h', '19h-21h', '21h-23h'];

export function jdFromDate(dd, mm, yy) {
  const a = INT((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
  if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  return jd;
}

export function jdToDate(jd) {
  let b, c;
  if (jd > 2299160) {
    const a = jd + 32044;
    b = INT((4 * a + 3) / 146097);
    c = a - INT((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = INT((4 * c + 3) / 1461);
  const e = c - INT((1461 * d) / 4);
  const m = INT((5 * e + 2) / 153);
  const day = e - INT((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * INT(m / 10);
  const year = b * 100 + d - 4800 + INT(m / 10);
  return { day, month, year };
}

function newMoon(k) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  let deltat;
  if (T < -11) deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
  else deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  return jd1 + C1 - deltat;
}

function sunLongitude(jdn) {
  const T = (jdn - 2451545.0) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L = L - PI * 2 * INT(L / (PI * 2));
  return L;
}

const getSunLongitude = (dayNumber, tz) => INT((sunLongitude(dayNumber - 0.5 - tz / 24) / PI) * 6);
const getNewMoonDay = (k, tz) => INT(newMoon(k) + 0.5 + tz / 24);

function getLunarMonth11(yy, tz) {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = INT(off / 29.530588853);
  let nm = getNewMoonDay(k, tz);
  if (getSunLongitude(nm, tz) >= 9) nm = getNewMoonDay(k - 1, tz);
  return nm;
}

function getLeapMonthOffset(a11, tz) {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function solarToLunar(dd, mm, yy, tz = 7) {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, tz);
  if (monthStart > dayNumber) monthStart = getNewMoonDay(k, tz);
  // Hiếm khi ước lượng k theo tuần trăng trung bình vẫn rơi sau ngày đang xét (vd 7/5/2054, 9/4/2062): lùi thêm một
  // tuần trăng, nếu không ngày âm sẽ ra số 0.
  if (monthStart > dayNumber) monthStart = getNewMoonDay(k - 1, tz);
  let a11 = getLunarMonth11(yy, tz);
  let b11 = a11;
  let lunarYear;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, tz);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, tz);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = INT((monthStart - a11) / 29);
  let leap = 0;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, tz);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) leap = 1;
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
  return { day: lunarDay, month: lunarMonth, year: lunarYear, leap, jd: dayNumber };
}

// ---- Kiểm tra ngày và đổi âm → dương ----
// Khoảng năm các ô nhập trên trang cho phép.
export const YEAR_MIN = 1900;
export const YEAR_MAX = 2199;

export function daysInSolarMonth(mm, yy) {
  if (mm === 2) return (yy % 4 === 0 && yy % 100 !== 0) || yy % 400 === 0 ? 29 : 28;
  return [4, 6, 9, 11].includes(mm) ? 30 : 31;
}

/** Ngày dương lịch có thật (31/2, 30/2, 31/4… trả về false thay vì bị cộng dồn sang tháng sau). */
export function isValidSolarDate(dd, mm, yy) {
  return [dd, mm, yy].every(Number.isInteger) && yy >= 1 && mm >= 1 && mm <= 12 && dd >= 1 && dd <= daysInSolarMonth(mm, yy);
}

const blankInput = (v) => v == null || v === '' || Number.isNaN(Number(v));

/**
 * Kiểm tra ngày dương lịch người dùng nhập. Trả về { ok: true, day, month, year } hoặc { ok: false, code } với code:
 * 'missing' (thiếu ô), 'year' (ngoài YEAR_MIN–YEAR_MAX), 'month', 'day' (kèm days = số ngày của tháng đó).
 */
export function checkSolarDate(d, m, y) {
  if ([d, m, y].some(blankInput)) return { ok: false, code: 'missing' };
  const day = Number(d), month = Number(m), year = Number(y);
  if (!Number.isInteger(year) || year < YEAR_MIN || year > YEAR_MAX) return { ok: false, code: 'year' };
  if (!Number.isInteger(month) || month < 1 || month > 12) return { ok: false, code: 'month' };
  const days = daysInSolarMonth(month, year);
  if (!Number.isInteger(day) || day < 1 || day > days) return { ok: false, code: 'day', days };
  return { ok: true, day, month, year };
}

/**
 * Kiểm tra ngày âm lịch người dùng nhập và đổi sang dương lịch. Trả về { ok: true, solar } hoặc { ok: false, code } với code:
 * 'missing', 'year', 'month', 'day' (ngoài 1–30), 'noLeap' (năm đó không nhuận tháng ấy), 'short' (tháng thiếu, chỉ 29 ngày).
 */
export function checkLunarDate(d, m, y, leap = false) {
  if ([d, m, y].some(blankInput)) return { ok: false, code: 'missing' };
  const day = Number(d), month = Number(m), year = Number(y);
  if (!Number.isInteger(year) || year < YEAR_MIN || year > YEAR_MAX) return { ok: false, code: 'year' };
  if (!Number.isInteger(month) || month < 1 || month > 12) return { ok: false, code: 'month' };
  if (!Number.isInteger(day) || day < 1 || day > 30) return { ok: false, code: 'day' };
  const solar = lunarToSolar(day, month, year, leap ? 1 : 0);
  if (solar) return { ok: true, solar };
  if (leap && !lunarToSolar(1, month, year, 1)) return { ok: false, code: 'noLeap' };
  return { ok: false, code: 'short' };
}

/**
 * Đổi ngày âm lịch sang dương lịch (thuật toán Hồ Ngọc Đức). Trả về null khi ngày âm không tồn tại:
 * ngày 30 của tháng thiếu, tháng nhuận mà năm đó không nhuận tháng ấy.
 */
export function lunarToSolar(ld, lm, ly, leap = 0, tz = 7) {
  if (![ld, lm, ly].every(Number.isInteger) || lm < 1 || lm > 12 || ld < 1 || ld > 30) return null;
  let a11, b11;
  if (lm < 11) { a11 = getLunarMonth11(ly - 1, tz); b11 = getLunarMonth11(ly, tz); }
  else { a11 = getLunarMonth11(ly, tz); b11 = getLunarMonth11(ly + 1, tz); }
  const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = lm - 11;
  if (off < 0) off += 12;
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, tz);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) leapMonth += 12;
    if (leap && lm !== leapMonth) return null;
    if (leap || off >= leapOff) off += 1;
  } else if (leap) return null;
  const s = jdToDate(getNewMoonDay(k + off, tz) + ld - 1);
  // Đổi ngược lại để loại ngày 30 của tháng thiếu (29 ngày).
  const back = solarToLunar(s.day, s.month, s.year, tz);
  if (back.day !== ld || back.month !== lm || back.year !== ly || back.leap !== (leap ? 1 : 0)) return null;
  return s;
}

// ---- 24 tiết khí ----
// Mỗi tiết khí ứng với 15° kinh độ Mặt Trời, bắt đầu từ Xuân phân (0°). Tính theo giờ Việt Nam (GMT+7).
export const SOLAR_TERMS = [
  { vi: 'Xuân phân', en: 'Spring Equinox' }, { vi: 'Thanh minh', en: 'Clear and Bright' }, { vi: 'Cốc vũ', en: 'Grain Rain' },
  { vi: 'Lập hạ', en: 'Start of Summer' }, { vi: 'Tiểu mãn', en: 'Grain Buds' }, { vi: 'Mang chủng', en: 'Grain in Ear' },
  { vi: 'Hạ chí', en: 'Summer Solstice' }, { vi: 'Tiểu thử', en: 'Minor Heat' }, { vi: 'Đại thử', en: 'Major Heat' },
  { vi: 'Lập thu', en: 'Start of Autumn' }, { vi: 'Xử thử', en: 'End of Heat' }, { vi: 'Bạch lộ', en: 'White Dew' },
  { vi: 'Thu phân', en: 'Autumn Equinox' }, { vi: 'Hàn lộ', en: 'Cold Dew' }, { vi: 'Sương giáng', en: 'Frost Descent' },
  { vi: 'Lập đông', en: 'Start of Winter' }, { vi: 'Tiểu tuyết', en: 'Minor Snow' }, { vi: 'Đại tuyết', en: 'Major Snow' },
  { vi: 'Đông chí', en: 'Winter Solstice' }, { vi: 'Tiểu hàn', en: 'Minor Cold' }, { vi: 'Đại hàn', en: 'Major Cold' },
  { vi: 'Lập xuân', en: 'Start of Spring' }, { vi: 'Vũ thủy', en: 'Rain Water' }, { vi: 'Kinh trập', en: 'Awakening of Insects' }
];

// Kinh độ Mặt Trời biểu kiến (độ): kinh độ thực ở trên, trừ quang sai và chương động
// (Meeus, Astronomical Algorithms, chương 25, công thức độ chính xác thấp, sai số khoảng 0,01°).
function apparentSunLongitudeDeg(jd) {
  const T = (jd - 2451545.0) / 36525;
  const omega = (125.04 - 1934.136 * T) * (PI / 180);
  const deg = (sunLongitude(jd) * 180) / PI - 0.00569 - 0.00478 * Math.sin(omega);
  return ((deg % 360) + 360) % 360;
}

/**
 * Tiết khí của một ngày (jd = số ngày Julius của ngày đó): tiết đang có hiệu lực lúc hết ngày theo giờ Việt Nam;
 * starts = true nếu tiết bắt đầu trong chính ngày đó. Thời điểm chuyển tiết sát nửa đêm có thể lệch một ngày
 * so với lịch in (sai số công thức khoảng 15 phút).
 */
export function solarTerm(jd, tz = 7) {
  const at = (t) => INT(apparentSunLongitudeDeg(t) / 15) % 24;
  const index = at(jd + 0.5 - tz / 24);
  return { index, vi: SOLAR_TERMS[index].vi, en: SOLAR_TERMS[index].en, starts: at(jd - 0.5 - tz / 24) !== index };
}

export const yearCanChi = (y) => ({ can: (y + 6) % 10, chi: (y + 8) % 12, text: `${CAN[(y + 6) % 10]} ${CHI[(y + 8) % 12]}` });
export const monthCanChi = (lm, ly) => ({ can: (ly * 12 + lm + 3) % 10, chi: (lm + 1) % 12, text: `${CAN[(ly * 12 + lm + 3) % 10]} ${CHI[(lm + 1) % 12]}` });
export const dayCanChi = (jd) => ({ can: (jd + 9) % 10, chi: (jd + 1) % 12, text: `${CAN[(jd + 9) % 10]} ${CHI[(jd + 1) % 12]}` });

// Nạp âm (60 Giáp Tý)
const NAP_AM = [
  ['Hải Trung Kim', 'Kim', 'Gold in the Sea'], ['Lư Trung Hỏa', 'Hỏa', 'Fire in the Furnace'], ['Đại Lâm Mộc', 'Mộc', 'Wood of the Great Forest'],
  ['Lộ Bàng Thổ', 'Thổ', 'Earth by the Roadside'], ['Kiếm Phong Kim', 'Kim', 'Sword-edge Metal'], ['Sơn Đầu Hỏa', 'Hỏa', 'Fire on the Mountain'],
  ['Giản Hạ Thủy', 'Thủy', 'Water in the Ravine'], ['Thành Đầu Thổ', 'Thổ', 'Earth on the City Wall'], ['Bạch Lạp Kim', 'Kim', 'White Wax Metal'],
  ['Dương Liễu Mộc', 'Mộc', 'Willow Wood'], ['Tuyền Trung Thủy', 'Thủy', 'Water in the Well'], ['Ốc Thượng Thổ', 'Thổ', 'Earth on the Roof'],
  ['Tích Lịch Hỏa', 'Hỏa', 'Thunder Fire'], ['Tùng Bách Mộc', 'Mộc', 'Pine Wood'], ['Trường Lưu Thủy', 'Thủy', 'Long-flowing Water'],
  ['Sa Trung Kim', 'Kim', 'Gold in the Sand'], ['Sơn Hạ Hỏa', 'Hỏa', 'Fire at the Foot of the Mountain'], ['Bình Địa Mộc', 'Mộc', 'Wood of the Plain'],
  ['Bích Thượng Thổ', 'Thổ', 'Earth on the Wall'], ['Kim Bạch Kim', 'Kim', 'Gold Leaf Metal'], ['Phú Đăng Hỏa', 'Hỏa', 'Lamp Fire'],
  ['Thiên Hà Thủy', 'Thủy', 'Heavenly River Water'], ['Đại Trạch Thổ', 'Thổ', 'Great Post-station Earth'], ['Thoa Xuyến Kim', 'Kim', 'Jewellery Metal'],
  ['Tang Đố Mộc', 'Mộc', 'Mulberry Wood'], ['Đại Khê Thủy', 'Thủy', 'Great Stream Water'], ['Sa Trung Thổ', 'Thổ', 'Earth in the Sand'],
  ['Thiên Thượng Hỏa', 'Hỏa', 'Heavenly Fire'], ['Thạch Lựu Mộc', 'Mộc', 'Pomegranate Wood'], ['Đại Hải Thủy', 'Thủy', 'Great Ocean Water']
];
export const ELEMENT_EN = { Kim: 'Metal', Mộc: 'Wood', Thủy: 'Water', Hỏa: 'Fire', Thổ: 'Earth' };
export const ELEMENT_COLORS = {
  Kim: { good: ['Trắng', 'Xám', 'Ghi', 'Vàng (Thổ sinh Kim)', 'Nâu đất'], bad: ['Đỏ', 'Hồng', 'Tím'] },
  Mộc: { good: ['Xanh lá', 'Xanh dương', 'Đen (Thủy sinh Mộc)'], bad: ['Trắng', 'Xám', 'Ghi'] },
  Thủy: { good: ['Đen', 'Xanh dương', 'Trắng (Kim sinh Thủy)', 'Xám'], bad: ['Vàng', 'Nâu đất'] },
  Hỏa: { good: ['Đỏ', 'Hồng', 'Tím', 'Xanh lá (Mộc sinh Hỏa)'], bad: ['Đen', 'Xanh dương'] },
  Thổ: { good: ['Vàng', 'Nâu đất', 'Đỏ, Hồng, Tím (Hỏa sinh Thổ)'], bad: ['Xanh lá'] }
};
export const ELEMENT_COLORS_EN = {
  Kim: { good: ['White', 'Grey', 'Silver', 'Yellow', 'Brown'], bad: ['Red', 'Pink', 'Purple'] },
  Mộc: { good: ['Green', 'Blue', 'Black'], bad: ['White', 'Grey', 'Silver'] },
  Thủy: { good: ['Black', 'Blue', 'White', 'Grey'], bad: ['Yellow', 'Brown'] },
  Hỏa: { good: ['Red', 'Pink', 'Purple', 'Green'], bad: ['Black', 'Blue'] },
  Thổ: { good: ['Yellow', 'Brown', 'Red', 'Pink', 'Purple'], bad: ['Green'] }
};

export function napAm(lunarYear) {
  const idx = (((lunarYear - 4) % 60) + 60) % 60;
  const [name, element, en] = NAP_AM[INT(idx / 2)];
  return { name, element, en, elementEn: ELEMENT_EN[element], canChi: yearCanChi(lunarYear).text };
}

// 12 day/hour stars (Thanh Long ... Câu Trận). good = Hoàng đạo
export const STARS = [
  { vi: 'Thanh Long', en: 'Azure Dragon', good: true },
  { vi: 'Minh Đường', en: 'Bright Hall', good: true },
  { vi: 'Thiên Hình', en: 'Heavenly Punishment', good: false },
  { vi: 'Chu Tước', en: 'Vermilion Bird', good: false },
  { vi: 'Kim Quỹ', en: 'Golden Coffer', good: true },
  { vi: 'Kim Đường (Bảo Quang)', en: 'Precious Light', good: true },
  { vi: 'Bạch Hổ', en: 'White Tiger', good: false },
  { vi: 'Ngọc Đường', en: 'Jade Hall', good: true },
  { vi: 'Thiên Lao', en: 'Heavenly Prison', good: false },
  { vi: 'Huyền Vũ', en: 'Black Tortoise', good: false },
  { vi: 'Tư Mệnh', en: 'Life Controller', good: true },
  { vi: 'Câu Trận', en: 'Hook Array', good: false }
];

export function dayStar(lunarMonth, dayChi) {
  const start = ((lunarMonth - 1) % 6) * 2;
  return STARS[(dayChi - start + 12) % 12];
}

export function goodHours(dayChi) {
  const s = (8 + 2 * (dayChi % 6)) % 12;
  return [0, 1, 4, 5, 7, 10].map((o) => (s + o) % 12).sort((a, b) => a - b).map((h) => ({ chi: h, name: CHI[h], nameEn: CHI_EN[h], range: HOUR_RANGES[h] }));
}

// ---- Ngày kỵ theo sách lịch cổ ----
// Chỉ đưa vào những bảng có nguồn ghi rõ dưới đây; không tự đặt thêm quy tắc riêng cho từng việc.
// Tra theo tháng âm lịch; tháng nhuận dùng bảng của tháng thường cùng số.
// Tam Nương: mùng 3, 7, 13, 18, 22, 27 âm lịch. Ngọc Hạp Chánh Tông (Viên Tài Hà Tấn Phát) xếp vào nhóm ngày kỵ cưới gả
// ("Phàm giá thú kỵ ngày Tu La, Tam Xa, Dương Công, Tam Nương…"); Hiệp Kỷ Biện Phương Thư không có mục này.
const TAM_NUONG = [3, 7, 13, 18, 22, 27];
// Nguyệt Kỵ: mùng 5, 14, 23. Khâm định Hiệp Kỷ Biện Phương Thư (bản Tứ khố), quyển 6, mục 月忌日, dẫn Tề Đông Dã Ngữ
// (Chu Mật, đời Tống): "俗以每月初五十四二十三日為月忌凡事必避之".
const NGUYET_KY = [5, 14, 23];
// Dương Công Kỵ Nhật: Hiệp Kỷ Biện Phương Thư, quyển 36, mục 楊公忌: "每月遞退二日故正月十三二月十一以至七月初一二十九
// 而終于十二月十九凡十三日" (lùi 2 ngày mỗi tháng, cả năm 13 ngày). Sách chép đây là tục kiêng phổ biến, coi là ngày
// "不宜出行舉事" (không nên xuất hành, khởi sự), dù soạn giả cho rằng cách tính không có căn cứ.
// Một số lịch Việt ghi tháng 7 là mùng 8 thay cho mùng 1; ở đây theo đúng văn bản Hiệp Kỷ.
const DUONG_CONG_KY = [null, [13], [11], [9], [7], [5], [3], [1, 29], [27], [25], [23], [21], [19]];
// Thọ Tử (Thụ Tử, 受死): chi ngày kỵ theo tháng âm: 1 Tuất, 2 Thìn, 3 Hợi, 4 Tỵ, 5 Tý, 6 Ngọ, 7 Sửu, 8 Mùi, 9 Dần,
// 10 Thân, 11 Mão, 12 Dậu (câu "Chính Tuất, nhị Thìn, tam Hợi…" trong các sách Thông thư; bảng sao xấu Ngọc Hạp ghi
// "xấu mọi việc, trừ săn bắn"). Lịch Nhật (暦注下段, 受死日) có cùng thứ tự chi nhưng tính theo tháng tiết khí.
const THO_TU = [null, 10, 4, 11, 5, 0, 6, 1, 7, 2, 8, 3, 9];
// Sát Chủ: Ngọc Hạp Chánh Tông có hai bảng, đều ghi "kỵ cất nhà, cưới gả".
// - "Ngày Sát Chủ" (theo sách Thọ Mai): "Nhất Tỵ, nhị Tý, tam Dương vị; Tứ Thố, ngũ Hầu, lục Khuyển quỷ; Thất Trư, bát Ngưu,
//   cửu Mã thị; Thập Kê, thập nhất Hổ, thập nhị Long" – lịch ngày nay gọi là Sát Chủ Âm. Có bảng khác đảo tháng 7 và 8
//   (Sửu/Hợi), bản giải nghĩa có chỗ ghi tháng Chạp là Thân; ở đây theo đúng câu thơ.
// - "Tháng Sát Chủ" (theo sách Lưu Thị): tháng Giêng ngày Tý; tháng 2, 3, 7, 9 ngày Sửu; tháng 4 ngày Tuất; tháng 11 ngày Mùi;
//   tháng 5, 6, 8, 10, 12 ngày Thìn – lịch ngày nay gọi là Sát Chủ Dương.
const SAT_CHU_AM = [null, 5, 0, 7, 3, 8, 10, 11, 1, 6, 9, 2, 4];
const SAT_CHU_DUONG = [null, 0, 1, 1, 10, 4, 4, 1, 4, 1, 4, 7, 4];

// Tên riêng, giữ nguyên ở cả bản tiếng Việt lẫn tiếng Anh.
export const TABOO_NAMES = {
  tamNuong: 'Tam Nương',
  nguyetKy: 'Nguyệt Kỵ',
  duongCongKy: 'Dương Công Kỵ',
  thoTu: 'Thọ Tử',
  satChuAm: 'Sát Chủ Âm',
  satChuDuong: 'Sát Chủ Dương'
};
// Điểm trừ: Tam Nương, Nguyệt Kỵ trừ nhẹ; ba loại sách ghi kỵ mọi việc lớn trừ nặng. Ngày phạm bất kỳ ngày kỵ nào
// đều không được xếp "Tốt" (xem evaluateDay).
const TABOO_WEIGHT = { tamNuong: 1, nguyetKy: 1, duongCongKy: 3, thoTu: 3, satChuAm: 3, satChuDuong: 3 };

/** Ngày kỵ của một ngày âm lịch (ngày, tháng âm; chi ngày 0 = Tý). */
export function dayTaboos(lunarDay, lunarMonth, dayChi) {
  const out = [];
  if (TAM_NUONG.includes(lunarDay)) out.push('tamNuong');
  if (NGUYET_KY.includes(lunarDay)) out.push('nguyetKy');
  if ((DUONG_CONG_KY[lunarMonth] || []).includes(lunarDay)) out.push('duongCongKy');
  if (THO_TU[lunarMonth] === dayChi) out.push('thoTu');
  if (SAT_CHU_AM[lunarMonth] === dayChi) out.push('satChuAm');
  if (SAT_CHU_DUONG[lunarMonth] === dayChi) out.push('satChuDuong');
  return out;
}

// ---- Tuổi (con giáp) và quan hệ địa chi ----
// Chỉ dùng ba quan hệ địa chi cơ bản: lục xung (hai chi cách nhau 6 vị trí: Tý–Ngọ, Sửu–Mùi, Dần–Thân, Mão–Dậu,
// Thìn–Tuất, Tỵ–Hợi), lục hợp (Tý–Sửu, Dần–Hợi, Mão–Tuất, Thìn–Dậu, Tỵ–Thân, Ngọ–Mùi) và tam hợp (Thân–Tý–Thìn,
// Dần–Ngọ–Tuất, Tỵ–Dậu–Sửu, Hợi–Mão–Mùi). Không xét Kim Lâu, Tam Tai, Hoang Ốc vì chưa có bảng kèm nguồn.

/** Quan hệ giữa chi tuổi và chi ngày: 'xung' | 'lucHop' | 'tamHop' | null. */
export function chiRelation(birthChi, dayChi) {
  if (Math.abs(birthChi - dayChi) === 6) return 'xung';
  if ((birthChi + dayChi) % 12 === 1) return 'lucHop';
  if (birthChi % 4 === dayChi % 4 && birthChi !== dayChi) return 'tamHop';
  return null;
}

/** Chi tuổi xung với ngày (lục xung): chi đối diện chi ngày. */
export const clashChi = (dayChi) => (dayChi + 6) % 12;

/**
 * Năm âm lịch dùng để tính tuổi (con giáp) của một người sinh theo dương lịch.
 * Có đủ ngày, tháng sinh thì đổi sang âm lịch: người sinh trước Tết thuộc năm âm lịch trước (vd 20/1/1995 là tuổi
 * Giáp Tuất 1994, không phải Ất Hợi). Chỉ có năm thì coi như sinh sau Tết (exact = false).
 * Trả về null khi không nhập năm; { error: 'year' | 'date' } khi năm ngoài khoảng hoặc ngày tháng không có thật.
 */
export function birthLunarYear(year, month, day) {
  const blank = (v) => v == null || v === '' || v === 0;
  if (blank(year)) return blank(month) && blank(day) ? null : { error: 'year' };
  const y = Number(year);
  if (!Number.isInteger(y) || y < YEAR_MIN || y > YEAR_MAX) return { error: 'year' };
  let lunarYear = y;
  const exact = !blank(month) || !blank(day);
  if (exact) {
    const m = Number(month), d = Number(day);
    if (blank(month) || blank(day) || !isValidSolarDate(d, m, y)) return { error: 'date' };
    lunarYear = solarToLunar(d, m, y).year;
  }
  const cc = yearCanChi(lunarYear);
  return { lunarYear, exact, beforeTet: lunarYear < y, chi: cc.chi, canChi: cc.text };
}

/**
 * Evaluate a solar date.
 * birth (không bắt buộc): năm âm lịch của một người, hoặc mảng năm âm lịch của nhiều người (vd cô dâu, chú rể;
 * phần tử trống thì bỏ qua). Dùng birthLunarYear() để đổi ngày sinh dương lịch ra năm âm lịch trước khi gọi.
 * Mỗi người: xung tuổi trừ 2 điểm, lục hợp hoặc tam hợp cộng 1 điểm.
 */
export function evaluateDay(dd, mm, yy, birth) {
  const lunar = solarToLunar(dd, mm, yy);
  const dCC = dayCanChi(lunar.jd);
  const mCC = monthCanChi(lunar.month, lunar.year);
  const yCC = yearCanChi(lunar.year);
  const star = dayStar(lunar.month, dCC.chi);
  const notes = [];
  let score = star.good ? 2 : -2;
  notes.push({ type: star.good ? 'good' : 'bad', key: star.good ? 'hoangDao' : 'hacDao', star });
  const taboos = dayTaboos(lunar.day, lunar.month, dCC.chi);
  for (const k of taboos) { score -= TABOO_WEIGHT[k]; notes.push({ type: 'bad', key: k }); }
  if (lunar.day === 1 || lunar.day === 15) notes.push({ type: 'info', key: lunar.day === 1 ? 'mung1' : 'ram' });
  const personals = (Array.isArray(birth) ? birth : [birth]).map((b, who) => {
    const by = Number(b);
    if (b == null || b === '' || !Number.isInteger(by) || by <= 0) return null;
    const rel = chiRelation((by + 8) % 12, dCC.chi);
    if (rel === 'xung') { score -= 2; notes.push({ type: 'bad', key: 'xungTuoi', who }); }
    else if (rel) { score += 1; notes.push({ type: 'good', key: rel, who }); }
    return rel;
  });
  // Phạm ngày kỵ thì tối đa là "Bình thường", kể cả khi hợp tuổi bù điểm.
  const rating = score >= 2 && !taboos.length ? 'good' : score >= 0 ? 'normal' : 'bad';
  const xung = clashChi(dCC.chi);
  return {
    solar: { day: dd, month: mm, year: yy },
    weekday: new Date(yy, mm - 1, dd).getDay(),
    lunar,
    canChi: { day: dCC.text, month: mCC.text, year: yCC.text },
    star,
    hours: goodHours(dCC.chi),
    term: solarTerm(lunar.jd),
    clash: { chi: xung, name: CHI[xung], nameEn: CHI_EN[xung] },
    score,
    rating,
    personal: personals.find((x) => x) || null,
    personals,
    taboos,
    tabooNames: taboos.map((k) => TABOO_NAMES[k]),
    notes
  };
}

/**
 * Vì sao một ngày được xếp Tốt / Bình thường / Xấu (kết quả evaluateDay khi không nhập tuổi), viết thành một câu.
 * Tiêu chí giống evaluateDay: hoàng đạo và không phạm ngày kỵ là Tốt; hoàng đạo phạm Tam Nương hoặc Nguyệt Kỵ là
 * Bình thường; hắc đạo, hoặc phạm Dương Công Kỵ, Thọ Tử, Sát Chủ là Xấu.
 */
export function ratingReason(e, lang = 'vi') {
  const vi = lang !== 'en';
  const names = e.tabooNames.join(', ');
  if (!e.star.good) {
    return vi ? `ngày hắc đạo (sao ${e.star.vi})${names ? `, lại phạm ${names}` : ''}` : `an inauspicious (Hắc Đạo) day under ${e.star.en}${names ? ` that also falls on ${names}` : ''}`;
  }
  if (!names) return vi ? `ngày hoàng đạo (sao ${e.star.vi}), không phạm ngày kỵ` : `an auspicious (Hoàng Đạo) day under ${e.star.en} with no taboo day`;
  return vi ? `ngày hoàng đạo (sao ${e.star.vi}) nhưng phạm ${names}` : `an auspicious (Hoàng Đạo) day under ${e.star.en}, but it falls on ${names}`;
}

/** Các năm âm lịch thuộc một chi (0 = Tý) trong khoảng [from, to], vd tuổi Tỵ: 1953, 1965, 1977… */
export function yearsOfChi(chi, from = 1950, to = 2020) {
  const out = [];
  for (let y = from; y <= to; y++) if ((y + 8) % 12 === chi) out.push(y);
  return out;
}

export function monthDays(mm, yy, birth) {
  const days = daysInSolarMonth(mm, yy);
  const out = [];
  for (let d = 1; d <= days; d++) out.push(evaluateDay(d, mm, yy, birth));
  return out;
}

