// Trợ cấp thôi việc / mất việc làm (Bộ luật Lao động 2019, Điều 46–47; NĐ 145/2020/NĐ-CP Điều 8)
// và trợ cấp thất nghiệp (Luật Việc làm 74/2025/QH15, hiệu lực 01/01/2026, Điều 38–39).
// Lương tối thiểu vùng theo kỳ (src/config/tax-vn.json → regionalMinWagePeriods, chọn qua salary.js):
// NĐ 293/2025/NĐ-CP đến 31/12/2026; NĐ 399/2026/NĐ-CP (khoản 1 Điều 3) từ 01/01/2027.
import { minWagePeriod } from './salary.js';

const safe = (x) => (Number.isFinite(x) && x > 0 ? x : 0);

// Khoản 3 Điều 8 NĐ 145/2020: tháng lẻ 1–6 tính 1/2 năm, trên 6 tháng tính 1 năm.
export function roundServiceYears(months) {
  const m = Math.floor(safe(months));
  const y = Math.floor(m / 12), r = m % 12;
  return y + (r === 0 ? 0 : r <= 6 ? 0.5 : 1);
}

// Thời gian tính = thực tế − đã đóng BHTN − đã được chi trả trợ cấp (không âm).
export const countedMonths = (total, insured = 0, paid = 0) => Math.max(0, safe(total) - safe(insured) - safe(paid));

// Lý do chấm dứt hợp đồng → khoản tiền được xét (BLLĐ 45/2019/QH14, hiệu lực 01/01/2021; Luật Việc làm 74/2025/QH15,
// hiệu lực 01/01/2026):
// - 'end'         hết hạn HĐ, xong việc, hai bên thỏa thuận, một bên đơn phương chấm dứt đúng luật (khoản 1, 2, 3, 9, 10
//                 Điều 34) → trợ cấp thôi việc (khoản 1 Điều 46).
// - 'restructure' bị cho thôi việc do thay đổi cơ cấu, công nghệ, lý do kinh tế, chia tách, sáp nhập (khoản 11 Điều 34,
//                 Điều 42, 43) → trợ cấp mất việc làm (khoản 1 Điều 47).
// - 'unlawful'    người lao động đơn phương chấm dứt trái pháp luật: không được trợ cấp thôi việc (khoản 1 Điều 40);
//                 tự ý bỏ việc từ 05 ngày làm việc liên tục cũng bị loại (điểm e khoản 1 Điều 36, khoản 1 Điều 46).
//                 Không được trợ cấp thất nghiệp (điểm a khoản 1 Điều 38 Luật Việc làm).
// - 'dismissed'   bị xử lý kỷ luật sa thải (khoản 8 Điều 34) – không nằm trong các khoản được trợ cấp thôi việc của
//                 khoản 1 Điều 46. Điểm a khoản 1 Điều 38 Luật Việc làm không loại trường hợp này khỏi trợ cấp thất nghiệp.
// - 'pension'     đủ điều kiện hưởng lương hưu: không có trợ cấp thôi việc (khoản 1 Điều 46), không có trợ cấp thất
//                 nghiệp (điểm a khoản 1 Điều 38 Luật Việc làm).
export const TERMINATION_REASONS = ['end', 'restructure', 'unlawful', 'dismissed', 'pension'];
export function terminationOutcome(reason) {
  switch (reason) {
    case 'restructure': return { reason, pay: 'loss', unemployment: true };
    case 'unlawful': return { reason, pay: 'none', unemployment: false };
    case 'dismissed': return { reason, pay: 'none', unemployment: true };
    case 'pension': return { reason, pay: 'none', unemployment: false };
    default: return { reason: 'end', pay: 'sev', unemployment: true };
  }
}

// Điều kiện chung Đ46, Đ47 BLLĐ 2019: đã làm việc thường xuyên từ đủ 12 tháng trở lên.
export const MIN_SERVICE_MONTHS = 12;

// Điều 46 BLLĐ 2019: mỗi năm làm việc được 1/2 tháng tiền lương.
// months: thời gian tính trợ cấp; totalMonths: tổng thời gian làm việc thực tế (xét điều kiện ≥ 12 tháng).
export function severance(avgSalary, months, totalMonths = months) {
  const eligible = safe(totalMonths) >= MIN_SERVICE_MONTHS;
  if (!eligible) return { eligible, years: 0, amount: 0 };
  const years = roundServiceYears(months);
  return { eligible, years, amount: 0.5 * safe(avgSalary) * years };
}

// Điều 47 BLLĐ 2019: mỗi năm 1 tháng tiền lương, ít nhất 2 tháng.
// Mức sàn 2 tháng chỉ áp dụng khi đủ điều kiện và thời gian tính > 0;
// thời gian tính = 0 (đã đóng BHTN toàn bộ) → 0, được bù bằng trợ cấp thất nghiệp.
export function jobLoss(avgSalary, months, totalMonths = months) {
  const eligible = safe(totalMonths) >= MIN_SERVICE_MONTHS;
  if (!eligible) return { eligible, years: 0, amount: 0, floored: false, coveredByUI: false };
  const s = safe(avgSalary);
  const years = roundServiceYears(months);
  if (years === 0) return { eligible, years, amount: 0, floored: false, coveredByUI: true };
  const raw = s * years;
  return { eligible, years, amount: Math.max(raw, 2 * s), floored: raw < 2 * s, coveredByUI: false };
}

// Điều 39 Luật Việc làm 2025: 60% lương bình quân, tối đa 5 × lương tối thiểu vùng;
// 12–36 tháng đóng: 3 tháng; mỗi 12 tháng thêm: +1 tháng, tối đa 12 tháng.
// Khoản 1 Điều 39: trần là 5 lần lương tối thiểu tháng theo vùng "được áp dụng tại tháng cuối cùng
// đóng bảo hiểm thất nghiệp" → lastMonth (Date hoặc 'YYYY-MM'), mặc định tháng hiện tại.
export function unemployment(avgInsuredSalary, insuredMonths, region = 1, lastMonth) {
  const s = safe(avgInsuredSalary);
  const m = Math.floor(safe(insuredMonths));
  const p = minWagePeriod(lastMonth);
  const minWage = p.values[String(region)] ?? p.values['1'];
  const cap = 5 * minWage;
  const monthly = Math.min(0.6 * s, cap);
  const duration = m < 12 ? 0 : m <= 36 ? 3 : Math.min(12, 3 + Math.floor((m - 36) / 12));
  return { monthly, capped: 0.6 * s > cap, cap, minWage, period: { from: p.from, until: p.until, source: p.source }, duration, total: monthly * duration, eligible: m >= 12 };
}
