// Lệ phí trước bạ & phí đăng ký, cấp biển số xe (cập nhật 01/12/2026).
// - Giá tính lệ phí: Bảng giá UBND tỉnh/thành nơi đăng ký (NĐ 175/2025/NĐ-CP sửa Điều 7 NĐ 10/2022/NĐ-CP).
//   Người dùng tự nhập; KHÔNG tự áp tỷ lệ chất lượng còn lại cho xe cũ.
// - Mức thu (Điều 8 NĐ 10/2022/NĐ-CP, sửa bởi NĐ 175/2025/NĐ-CP):
//   + Xe máy: lần đầu 2%, lần 2 trở đi 1% (toàn quốc).
//   + Ô tô chở người ≤ 9 chỗ (kể cả pick-up chở người) lần đầu: 10%; HĐND tỉnh được tăng tối đa 50% (≤ 15%).
//     Hải Phòng 12% theo NQ 14/2026/NQ-HĐND; tỉnh khác: xem nghị quyết HĐND tỉnh.
//   + Pick-up chở hàng cabin kép, VAN ≥ 2 hàng ghế lần đầu: 60% mức ô tô con của tỉnh.
//   + Ô tô khác (tải, khách > 9 chỗ...): 2%. Ô tô lần 2 trở đi: 2%.
//   + Ô tô điện chạy pin lần đầu: 0% đến hết 28/02/2027 (NĐ 51/2025/NĐ-CP).
// - Lệ phí cấp mới chứng nhận đăng ký xe và biển số: TT 155/2025/TT-BTC ngày 31/12/2025 (hiệu lực 01/01/2026,
//   Điều 8 khoản 1; khoản 2–3: TT 60/2023/TT-BTC hết hiệu lực, bãi bỏ khoản 5 Điều 1 TT 71/2025/TT-BTC),
//   Điều 5 + Biểu mức thu mục I:
//   ô tô ≤ 9 chỗ (bao gồm cả xe con pick-up) 14.000.000 / 140.000; ô tô khác 350.000 / 100.000;
//   mô tô ≤ 15tr 700.000, 15–40tr 1.400.000, > 40tr 2.800.000 ở khu vực I; 105.000 ở khu vực II.
//   Trị giá mô tô để xác định mức thu = giá tính lệ phí trước bạ (Điều 5 khoản 4).
//   Khu vực theo nơi cư trú/trụ sở (Điều 5 khoản 2). Khu vực I: Hà Nội, TP.HCM trừ đặc khu; khu vực II: đặc khu
//   thuộc khu vực I và các tỉnh, thành khác (Điều 4 khoản 2).
//   "Ô tô tải pick-up cabin kép", VAN không phải "xe con pick-up" → nhóm ô tô khác.
import TAX from '../config/tax-vn.json';

export const CAR_RATES = [0.1, 0.11, 0.12, 0.13, 0.14, 0.15];
export const EV_FREE_UNTIL = new Date(2027, 1, 28, 23, 59, 59); // hết 28/02/2027

// Giảm lệ phí trước bạ lần 2 trở đi cho công dân có tài khoản định danh điện tử mức 2: TT 117/2026/TT-BTC ngày 14/8/2026
// (toàn văn trên xaydungchinhsach.chinhphu.vn, đọc 01/12/2026), triển khai NQ 66.22/2026/NQ-CP.
//   Điều 1 khoản 1 điểm b: ô tô chở người từ 09 chỗ trở xuống nộp lần 2 trở đi giảm 50%;
//   điểm c: xe mô tô nộp lần 2 trở đi giảm 100%. Chỉ 01 lần cho mỗi loại tài sản (nhà, đất; ô tô; xe mô tô)/01 công dân/01 năm;
//   số được giảm tối đa 05 lần mức lương cơ sở tại thời điểm kê khai (lương cơ sở: src/config/tax-vn.json).
//   Điểm d: khai, nộp hồ sơ lệ phí trước bạ điện tử bằng tài khoản định danh mức 2; bên chuyển nhượng đã tích hợp trên VNeID
//   05 loại giấy tờ cơ bản, mã số thuế cá nhân và thông tin đăng ký xe.
//   Hiệu lực 15/8/2026 đến hết 28/02/2027 (Điều 2 khoản 1). Công cụ không kiểm tra được điều kiện → chỉ báo "nếu đủ điều kiện",
//   không trừ vào tổng. Pick-up chở hàng, VAN, ô tô khác không thuộc điểm b.
export const VNEID_CUT = { moto: 1, car9: 0.5, ev: 0.5 };
export const VNEID_CUT_FROM = new Date(2026, 7, 15); // 15/08/2026
export const VNEID_CUT_UNTIL = new Date(2027, 1, 28, 23, 59, 59); // hết 28/02/2027
export const VNEID_CUT_MAX = 5 * TAX.baseSalary;

export function vneidCut({ vehicle, first, tax, now = new Date() } = {}) {
  const t = Number.isFinite(tax) && tax > 0 ? tax : 0;
  const active = !first && now >= VNEID_CUT_FROM && now <= VNEID_CUT_UNTIL;
  const rate = active ? VNEID_CUT[vehicle] || 0 : 0;
  const raw = Math.round(t * rate);
  const cut = Math.min(raw, VNEID_CUT_MAX);
  return { rate, cut, after: t - cut, cap: VNEID_CUT_MAX, capped: raw > VNEID_CUT_MAX };
}

export const VEHICLES = [
  { id: 'moto', vi: 'Xe máy', en: 'Motorbike' },
  { id: 'car9', vi: 'Ô tô ≤ 9 chỗ (kể cả pick-up chở người)', en: 'Car ≤ 9 seats (incl. passenger pick-up)' },
  { id: 'pickup', vi: 'Pick-up chở hàng cabin kép / VAN ≥ 2 hàng ghế', en: 'Double-cab cargo pick-up / VAN with ≥ 2 seat rows' },
  { id: 'ev', vi: 'Ô tô điện chạy pin', en: 'Battery electric car' },
  { id: 'other', vi: 'Ô tô khác (tải, khách > 9 chỗ...)', en: 'Other vehicles (trucks, buses > 9 seats...)' },
];

// [khu vực I, khu vực II] – Biểu mức thu mục I, TT 155/2025/TT-BTC (từ 01/01/2026).
export const PLATE_FEES = {
  car9: [14_000_000, 140_000],
  carOther: [350_000, 100_000],
  moto15: [700_000, 105_000],
  moto40: [1_400_000, 105_000],
  motoMax: [2_800_000, 105_000],
};

export const MAX_PRICE = 1e13;
const safe = (x) => (Number.isFinite(x) && x > 0 ? Math.min(x, MAX_PRICE) : 0);

export function plateFee(vehicle, price, region) {
  const i = region === '1' ? 0 : 1;
  if (vehicle === 'moto') {
    if (price <= 15_000_000) return PLATE_FEES.moto15[i];
    if (price <= 40_000_000) return PLATE_FEES.moto40[i];
    return PLATE_FEES.motoMax[i];
  }
  // Pick-up chở hàng cabin kép, VAN và ô tô khác: nhóm ô tô khác. "Xe con pick-up", ô tô điện ≤ 9 chỗ: nhóm ≤ 9 chỗ.
  if (vehicle === 'other' || vehicle === 'pickup') return PLATE_FEES.carOther[i];
  return PLATE_FEES.car9[i];
}

export function registrationFee({ vehicle = 'moto', price = 0, first = true, carRate = 0.1, region = '2', now = new Date() } = {}) {
  const P = safe(price);
  const v = VEHICLES.some((x) => x.id === vehicle) ? vehicle : 'moto';
  const cr = CAR_RATES.includes(Number(carRate)) ? Number(carRate) : 0.1;
  const evExpired = v === 'ev' && first && now > EV_FREE_UNTIL;
  let rate;
  if (v === 'moto') rate = first ? 0.02 : 0.01;
  else if (!first) rate = 0.02;
  else if (v === 'car9') rate = cr;
  else if (v === 'pickup') rate = Math.round(cr * 0.6 * 10000) / 10000;
  else if (v === 'ev') rate = evExpired ? cr : 0;
  else rate = 0.02;
  const tax = Math.round(P * rate);
  const plate = first ? plateFee(v, P, region) : 0;
  const vneid = vneidCut({ vehicle: v, first, tax: P > 0 ? tax : 0, now });
  if (P <= 0) return { vehicle: v, price: 0, first, rate, carRate: cr, region: region === '1' ? '1' : '2', tax: 0, plate: 0, total: 0, evExpired, vneid, missingPrice: true };
  return { vehicle: v, price: P, first, rate, carRate: cr, region: region === '1' ? '1' : '2', tax, plate, total: tax + plate, evExpired, vneid, missingPrice: false };
}
