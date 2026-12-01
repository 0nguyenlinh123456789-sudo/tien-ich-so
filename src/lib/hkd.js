// Thuế hộ kinh doanh 2026.
// - Ngưỡng doanh thu không chịu thuế: Luật Thuế TNCN 109/2025/QH15 Điều 7 (gốc 500 triệu),
//   nâng lên 1 tỷ đồng bởi NĐ 141/2026/NĐ-CP, áp dụng từ 01/01/2026.
// - Bỏ thuế khoán, bỏ lệ phí môn bài từ 01/01/2026: NQ 198/2025/QH15 Điều 10.
// - GTGT theo phương pháp trực tiếp trên doanh thu: Luật Thuế GTGT 48/2024/QH15.
// - Cho thuê bất động sản: (R − ngưỡng) × 5%, không có phương pháp thu nhập (Điều 7 khoản 4 Luật 109/2025/QH15).
// - Giảm 30% số thuế TNCN phải nộp kỳ tính thuế năm 2026 và 2027 đối với thu nhập từ kinh doanh của cá nhân cư trú
//   có doanh thu năm không quá 10 tỷ đồng: NQ 43/2026/QH16 Điều 1 khoản 1 (hiệu lực 24/8/2026, Điều 2).
//   NĐ 398/2026/NĐ-CP (hiệu lực 29/10/2026, Điều 4) Điều 2 khoản 2: tính trên toàn bộ TNCN từ sản xuất, kinh doanh,
//   không phân biệt phương pháp tính thuế; ghi chú chỉ tiêu [09]/[10] Mẫu số 01 kể cả cho thuê bất động sản.
//   Điều 2 khoản 4 điểm c: doanh thu thực tế vượt 10 tỷ thì không được giảm, nộp bổ sung (Mẫu số 03);
//   điểm d: đã khai nhưng chưa khai giảm thì khai bổ sung hoặc xác định khi quyết toán năm.
export const THRESHOLD = 1_000_000_000;
export const TIER_3B = 3_000_000_000;
export const TIER_50B = 50_000_000_000;
export const PIT_CUT_MAX_REVENUE = 10_000_000_000;
export const PIT_CUT = { 2026: 0.3, 2027: 0.3 };
export const pitCutRate = (year, revenue) => (revenue <= PIT_CUT_MAX_REVENUE ? PIT_CUT[year] ?? 0 : 0);

// vat/pit: tỷ lệ; vatEst: tỷ lệ GTGT là ước tính; rent: cho thuê BĐS.
export const SECTORS = [
  { id: 'goods', vat: 0.01, pit: 0.005, vi: 'Phân phối, cung cấp hàng hóa', en: 'Distribution of goods' },
  { id: 'service', vat: 0.05, pit: 0.02, vi: 'Dịch vụ, xây dựng không bao thầu nguyên vật liệu', en: 'Services, construction without materials' },
  { id: 'production', vat: 0.03, pit: 0.015, vi: 'Sản xuất, vận tải, dịch vụ gắn với hàng hóa, xây dựng có bao thầu nguyên vật liệu', en: 'Manufacturing, transport, goods-related services, construction with materials' },
  { id: 'agency', vat: 0.05, pit: 0.05, vi: 'Cho thuê tài sản; đại lý bảo hiểm, xổ số, bán hàng đa cấp', en: 'Asset leasing; insurance, lottery, multi-level agents' },
  { id: 'digital', vat: 0.05, pit: 0.05, vatEst: true, vi: 'Nội dung số: quảng cáo, game, phim, nhạc số', en: 'Digital content: ads, games, films, music' },
  { id: 'other', vat: 0.02, pit: 0.01, vi: 'Hoạt động kinh doanh khác', en: 'Other business activities' },
  { id: 'rent', vat: 0.05, pit: 0.05, vatEst: true, rent: true, vi: 'Cho thuê bất động sản (không phải lưu trú)', en: 'Real-estate leasing (non-accommodation)' },
];

const safe = (x) => (Number.isFinite(x) && x > 0 ? x : 0);

// rateAmt / incomeAmt: TNCN của 2 phương án TRƯỚC khi giảm (giảm 30% như nhau nên không đổi phương án thấp hơn).
// pitBefore: TNCN trước giảm; pitCut: số được giảm; pit: TNCN phải nộp sau giảm.
export function hkdTax(revenue, sectorId = 'goods', expenses = 0, { year = new Date().getFullYear() } = {}) {
  const R = safe(revenue);
  const C = safe(expenses);
  const s = SECTORS.find((x) => x.id === sectorId) ?? SECTORS[0];
  const cutRate = pitCutRate(Number(year), R);
  // Năm có chính sách giảm nhưng doanh thu vượt 10 tỷ: mất mức giảm.
  const cutLost = !cutRate && PIT_CUT[Number(year)] !== undefined && R > PIT_CUT_MAX_REVENUE;
  const base = { sector: s, revenue: R, expenses: C, exempt: R <= THRESHOLD, year: Number(year), cutRate, cutLost };
  if (base.exempt) return { ...base, vat: 0, pit: 0, pitBefore: 0, pitCut: 0, total: 0, monthly: 0, mode: 'exempt' };

  const vat = R * s.vat;
  let pit, mode, rateAmt = null, incomeAmt = null, lower = null, incomeRate = null;
  if (s.rent) {
    mode = 'rent';
    pit = (R - THRESHOLD) * s.pit;
  } else if (R <= TIER_3B) {
    mode = 'choice';
    incomeRate = 0.15;
    rateAmt = (R - THRESHOLD) * s.pit;
    incomeAmt = Math.max(0, R - C) * incomeRate;
    lower = incomeAmt < rateAmt ? 'income' : 'rate';
    pit = Math.min(rateAmt, incomeAmt);
  } else {
    mode = 'income';
    incomeRate = R <= TIER_50B ? 0.17 : 0.2;
    pit = Math.max(0, R - C) * incomeRate;
  }
  const pitBefore = pit;
  const pitCut = Math.round(pitBefore * cutRate);
  pit = pitBefore - pitCut;
  const total = vat + pit;
  // Trên 3 tỷ bắt buộc phương pháp thu nhập: chi phí = 0 cho ra số thuế phóng đại → cảnh báo.
  const missingExpenses = mode === 'income' && C === 0;
  return { ...base, vat, pit, pitBefore, pitCut, total, monthly: total / 12, mode, rateAmt, incomeAmt, lower, incomeRate, missingExpenses };
}
