// Unit factors to a base unit (exact international definitions). Temperature uses functions.
const u = (vi, en, f, extra) => ({ name: { vi, en }, f, ...extra });

// ───────── Đơn vị Việt Nam thường dùng ─────────
// Khối lượng vàng, bạc – Nghị định 86/2012/NĐ-CP (hiệu lực 15/12/2012), Phụ lục IV "đơn vị đo theo tập quán trong nước",
//   chỉ dùng đo khối lượng vàng, bạc: 1 lượng = 37,5 g; 1 đồng cân (chỉ) = 3,75 g; 1 phân = 0,375 g. "Cây" là tên gọi khác của lượng.
//   (NĐ 13/2022/NĐ-CP chỉ bãi bỏ khoản 2 Điều 17 NĐ 86/2012, không đổi các phụ lục.)
// Tấn – NĐ 86/2012/NĐ-CP Phụ lục III: 1 t = 1 000 kg. Tạ = 100 kg (cùng giá trị với quintal ở Phụ lục VI).
// Lạng = 100 g, cân = 1 kg, yến = 10 kg, tạ = 100 kg: giá trị dùng hiện nay (vi.wikipedia "Hệ đo lường cổ Việt Nam",
//   bảng Khối lượng, cột giá trị hiện nay; giá trị cổ khác: 1 lạng = 37,8 g, 1 cân = 604,5 g – không dùng ở đây).
// Troy ounce (ounce vàng quốc tế) = 480 grain × 64,79891 mg = 31,1034768 g (định nghĩa quốc tế, chính xác).
export const GOLD_G = { phan: 0.375, chi: 3.75, luong: 37.5, ozt: 31.1034768 };

// Đơn vị ruộng đất theo tập quán – KHÔNG phải đơn vị đo pháp định, mỗi vùng một khác (nên giao diện bắt chọn vùng):
// - Bắc Bộ: 1 mẫu = 3 600 m², 1 sào = 360 m² (United Nations, "World Weights and Measures: Handbook for Statisticians",
//   1966, dẫn qua vi.wikipedia "Hệ đo lường cổ Việt Nam" và "Mẫu (đơn vị đo)").
// - Trung Bộ: 1 sào = 500 m², 1 mẫu = 10 sào = 5 000 m² (vi.wikipedia "Sào (đơn vị đo)"; cách tính 15 thước × 33,33 m² = 499,95 m²).
//   Tài liệu khác ghi 497 m² / 4 970 m² (bảng "Hệ đo lường cổ Việt Nam"; A. M. Savani 1955) – nêu trong ghi chú giao diện.
// - Nam Bộ: 1 công (= 1 sào Nam Bộ) = 1 000 m², 1 mẫu = 10 công = 10 000 m² (vi.wikipedia "Mẫu (đơn vị đo)", dẫn Savani 1955).
//   "Công tầm lớn" 1 296 m² (= 36 m × 36 m, 12 tầm × 12 tầm với tầm 3 m) còn dùng ở một số nơi ở miền Tây.
export const LAND_REGIONS = {
  bac: { vi: 'Bắc Bộ', en: 'North' },
  trung: { vi: 'Trung Bộ', en: 'Central' },
  nam: { vi: 'Nam Bộ', en: 'South' }
};
export const LAND_UNITS = [
  { key: 'sao_bac', region: 'bac', m2: 360, vi: 'Sào Bắc Bộ', en: 'Sào (North)' },
  { key: 'mau_bac', region: 'bac', m2: 3600, vi: 'Mẫu Bắc Bộ', en: 'Mẫu (North)' },
  { key: 'sao_trung', region: 'trung', m2: 500, vi: 'Sào Trung Bộ', en: 'Sào (Central)' },
  { key: 'mau_trung', region: 'trung', m2: 5000, vi: 'Mẫu Trung Bộ', en: 'Mẫu (Central)' },
  { key: 'cong_nam', region: 'nam', m2: 1000, vi: 'Công (sào) Nam Bộ', en: 'Công (South)' },
  { key: 'mau_nam', region: 'nam', m2: 10000, vi: 'Mẫu Nam Bộ', en: 'Mẫu (South)' },
  { key: 'cong_lon', region: 'nam', m2: 1296, vi: 'Công tầm lớn Nam Bộ', en: 'Large công (South)' }
];
const m2Label = (x, sep = '.') => String(x).replace(/\B(?=(\d{3})+$)/g, sep);
const landUnits = Object.fromEntries(LAND_UNITS.map((x) => [x.key, u(`${x.vi} (${m2Label(x.m2)} m²)`, `${x.en}, ${m2Label(x.m2, ',')} m²`, x.m2, { region: x.region })]));

/** Area in m² expressed in each customary land unit: [{ key, region, m2, vi, en, value }]. */
export function landEquivalents(m2) {
  const v = Number(m2);
  return LAND_UNITS.map((x) => ({ ...x, value: Number.isFinite(v) ? v / x.m2 : NaN }));
}

export const UNITS = {
  length: {
    icon: '📏', name: { vi: 'Độ dài', en: 'Length' }, pair: ['cm', 'in'],
    units: { mm: u('Milimét (mm)', 'Millimeters (mm)', 0.001), cm: u('Xentimét (cm)', 'Centimeters (cm)', 0.01), m: u('Mét (m)', 'Meters (m)', 1), km: u('Kilômét (km)', 'Kilometers (km)', 1000), in: u('Inch (in)', 'Inches (in)', 0.0254), ft: u('Foot (ft)', 'Feet (ft)', 0.3048), ftin: u('Feet + inch', 'Feet + inches', 0.3048), yd: u('Yard', 'Yards', 0.9144), mi: u('Dặm (mile)', 'Miles', 1609.344) }
  },
  weight: {
    icon: '⚖️', name: { vi: 'Khối lượng', en: 'Weight' }, pair: ['kg', 'lb'],
    note: { vi: 'Lạng, yến, tạ theo cách dùng hiện nay: 1 lạng = 100 g, 1 cân = 1 kg, 1 yến = 10 kg, 1 tạ = 100 kg, 1 tấn = 1.000 kg. Vàng dùng chỉ, lượng riêng – xem mục Vàng.', en: 'Vietnamese market units as used today: 1 lạng = 100 g, 1 cân = 1 kg, 1 yến = 10 kg, 1 tạ = 100 kg. Gold has its own units – see Gold.' },
    units: { g: u('Gam (g)', 'Grams (g)', 0.001), lang: u('Lạng (100 g)', 'Lạng (100 g)', 0.1), kg: u('Kilôgam (kg, cân, ký)', 'Kilograms (kg)', 1), yen: u('Yến (10 kg)', 'Yến (10 kg)', 10), ta: u('Tạ (100 kg)', 'Tạ (100 kg)', 100), t: u('Tấn', 'Metric tons', 1000), lb: u('Pound (lb)', 'Pounds (lb)', 0.45359237), oz: u('Ounce (oz)', 'Ounces (oz)', 0.028349523125), st: u('Stone', 'Stone', 6.35029318) }
  },
  gold: {
    icon: '🥇', name: { vi: 'Vàng', en: 'Gold (VN)' }, pair: ['chi', 'g'], def: 1,
    note: { vi: 'Theo Phụ lục IV Nghị định 86/2012/NĐ-CP: 1 lượng (cây) = 37,5 g; 1 chỉ (đồng cân) = 3,75 g; 1 phân = 0,375 g. Ounce vàng quốc tế (troy ounce) = 31,1034768 g, khác ounce thường 28,35 g.', en: 'Under Decree 86/2012/NĐ-CP, Appendix IV: 1 lượng (cây, tael) = 37.5 g; 1 chỉ = 3.75 g; 1 phân = 0.375 g. A troy ounce is 31.1034768 g.' },
    units: { chi: u('Chỉ vàng (3,75 g)', 'Chỉ (3.75 g)', GOLD_G.chi), luong: u('Lượng / cây vàng (37,5 g)', 'Lượng / cây (37.5 g)', GOLD_G.luong), phan: u('Phân vàng (0,375 g)', 'Phân (0.375 g)', GOLD_G.phan), g: u('Gam (g)', 'Grams (g)', 1), kg: u('Kilôgam (kg)', 'Kilograms (kg)', 1000), ozt: u('Ounce vàng (troy oz)', 'Troy ounces (oz t)', GOLD_G.ozt) }
  },
  land: {
    icon: '🌾', name: { vi: 'Ruộng đất', en: 'Land (VN)' }, pair: ['sao_bac', 'm2'], def: 1, regional: true,
    note: { vi: 'Sào, mẫu, công là đơn vị tập quán, mỗi vùng một khác, không phải đơn vị đo pháp định. Bắc Bộ: 1 sào = 360 m². Trung Bộ: 1 sào ≈ 500 m² (có tài liệu ghi 497 m²). Nam Bộ: 1 công = 1.000 m², riêng công tầm lớn 1.296 m². Ở cả ba vùng 1 mẫu = 10 sào (công). Khi mua bán nên đối chiếu số m² trên giấy tờ đất.', en: 'Sào, mẫu and công are customary units that differ by region and are not legal units. North: 1 sào = 360 m². Central: 1 sào ≈ 500 m² (some sources say 497 m²). South: 1 công = 1,000 m² (large công: 1,296 m²). 1 mẫu = 10 sào/công. Check the m² figure on the land papers.' },
    units: { ...landUnits, m2: u('Mét vuông (m²)', 'Square meters (m²)', 1), ha: u('Héc-ta (ha)', 'Hectares (ha)', 10000) }
  },
  temp: {
    icon: '🌡️', name: { vi: 'Nhiệt độ', en: 'Temperature' }, pair: ['f', 'c'],
    units: { c: u('Độ C', 'Celsius (°C)', null), f: u('Độ F', 'Fahrenheit (°F)', null), k: u('Kelvin', 'Kelvin (K)', null) }
  },
  volume: {
    icon: '🧪', name: { vi: 'Thể tích', en: 'Volume' }, pair: ['l', 'gal'],
    units: { ml: u('Mililít (ml)', 'Milliliters (ml)', 0.001), l: u('Lít (l)', 'Liters (l)', 1), gal: u('Gallon (Mỹ)', 'US gallons', 3.785411784), qt: u('Quart (Mỹ)', 'US quarts', 0.946352946), cup: u('Cup (Mỹ)', 'US cups', 0.2365882365), floz: u('Fl oz (Mỹ)', 'US fl oz', 0.0295735295625) }
  },
  area: {
    icon: '📐', name: { vi: 'Diện tích', en: 'Area' }, pair: ['m2', 'ft2'],
    units: { m2: u('Mét vuông (m²)', 'Square meters', 1), ft2: u('Feet vuông (ft²)', 'Square feet', 0.09290304), ha: u('Héc-ta', 'Hectares', 10000), acre: u('Mẫu Anh (acre)', 'Acres', 4046.8564224), km2: u('Km²', 'Square km', 1e6) }
  },
  speed: {
    icon: '🚗', name: { vi: 'Tốc độ', en: 'Speed' }, pair: ['kmh', 'mph'],
    units: { kmh: u('km/h', 'km/h', 1 / 3.6), mph: u('mph', 'mph', 0.44704), ms: u('m/s', 'm/s', 1), kn: u('Hải lý/giờ', 'Knots', 1852 / 3600) }
  }
};

const toC = { c: (x) => x, f: (x) => (x - 32) * 5 / 9, k: (x) => x - 273.15 };
const fromC = { c: (x) => x, f: (x) => x * 9 / 5 + 32, k: (x) => x + 273.15 };

// "Feet + inch" (ftin) is a display format, offered only as a target: convert to inches, round to `digits`,
// then carry 12″ into a foot so 71,98 in shows as 6′ 0″, never 5′ 12,0″. Its factor above is decimal feet.
export function feetInches(inches, digits = 1) {
  const f = 10 ** digits;
  const total = Math.round(Math.abs(Number(inches) || 0) * f) / f;
  const ft = Math.floor(total / 12 + 1e-9);
  return { ft, inch: Math.round((total - ft * 12) * f) / f, neg: inches < 0 };
}

export function convert(cat, value, from, to) {
  if (cat === 'temp') return fromC[to](toC[from](value));
  const U = UNITS[cat].units;
  return (value * U[from].f) / U[to].f;
}
