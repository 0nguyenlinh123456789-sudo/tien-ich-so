// Quyết toán thuế TNCN năm & thuế phát sinh do thưởng (kỳ tính thuế 2026).
// - Biểu lũy tiến 5 bậc: Luật Thuế TNCN 109/2025/QH15 (áp dụng kỳ tính thuế 2026).
// - Giảm trừ gia cảnh 15.500.000 / 6.200.000 đ/tháng: NQ 110/2025/UBTVQH15.
// Số liệu đọc từ src/config/tax-vn.json qua salary.js, không hardcode.
import { progressiveTax, TAX_CONFIG as TAX } from './salary.js';

const safe = (x) => {
  const v = Number(x);
  return Number.isFinite(v) && v > 0 ? v : 0;
};

export const ANNUAL_BRACKETS = TAX.taxBrackets.map((b) => ({ upTo: b.upTo == null ? null : b.upTo * 12, rate: b.rate }));

// Thu nhập được miễn thuế nằm trong tổng lương, thưởng (trừ ra trước khi tính thuế):
// - exemptOvertime: tiền lương làm việc ban đêm, làm thêm giờ đúng điều kiện và thời gian theo pháp luật lao động
//   — khoản 8 Điều 4 Luật Thuế TNCN 109/2025/QH15 (tiền lương của cá nhân cư trú: từ kỳ tính thuế 2026, khoản 2 Điều 29);
//   khoản 1 Điều 26 NĐ 253/2026/NĐ-CP (hiệu lực 01/7/2026, áp dụng kỳ tính thuế 2026 theo điểm a khoản 1 Điều 69).
//   Phần vượt mức quy định vẫn chịu thuế (khoản 3 Điều 26) nên người dùng để phần đó trong tổng thu nhập.
// - exemptLeave: tiền lương trả cho ngày phép năm chưa nghỉ khi thôi việc, mất việc (khoản 3 Điều 113 BLLĐ 2019)
//   — khoản 8 Điều 4 Luật 109/2025/QH15; khoản 2 Điều 26 NĐ 253/2026/NĐ-CP.
// Tổng miễn thuế không vượt quá tổng thu nhập đã nhập.
//
// Các khoản giảm trừ khác (kỳ tính thuế 2026; mức trần đọc từ tax-vn.json → otherDeductions):
// - medical: chi khám bệnh, chữa bệnh tại cơ sở y tế trong nước thuộc phạm vi danh mục do bảo hiểm y tế chi trả,
//   của người nộp thuế và người phụ thuộc, tổng không quá 23 triệu đồng/năm — điểm a khoản 2 Điều 49 NĐ 253/2026/NĐ-CP.
// - education: học phí tại cơ sở giáo dục - đào tạo trong nước (mầm non, phổ thông, nghề nghiệp, đại học, kỹ năng
//   chuyên môn), tổng không quá 24 triệu đồng/năm — điểm b khoản 2 Điều 49 NĐ 253/2026/NĐ-CP (khoản 2 Điều 11 Luật).
// - charity: đóng góp từ thiện, nhân đạo, khuyến học vào tổ chức, quỹ được phép thành lập — khoản 1 Điều 49
//   (khoản 1 Điều 11 Luật); nghị định không đặt mức trần, chỉ bị giới hạn bởi thu nhập còn lại.
// - pension: đóng bảo hiểm hưu trí bổ sung, mua bảo hiểm hưu trí tự nguyện, bảo hiểm nhân thọ, tổng không quá
//   3 triệu đồng/tháng, gồm cả phần người sử dụng lao động đóng — điểm a khoản 2 Điều 46 NĐ 253/2026/NĐ-CP.
//   pensionMonths = số tháng có đóng (1–12): trần năm = 3 triệu × số tháng.
// mustSelfFile: có khoản giảm trừ Điều 49 (y tế, giáo dục, từ thiện) thì người nộp thuế phải tự quyết toán,
//   không ủy quyền cho nơi trả thu nhập — khoản 3 Điều 51 NĐ 253/2026/NĐ-CP.
// smallExempt: số thuế phải nộp thêm sau quyết toán từ 50.000 đồng trở xuống được miễn — điểm a khoản 2 Điều 32
//   NĐ 252/2026/NĐ-CP (hiệu lực 01/7/2026).
const OD = TAX.otherDeductions;
export const OTHER_DEDUCTION_CAPS = { medicalYear: OD.medicalYearCap, educationYear: OD.educationYearCap, pensionLifeMonth: OD.pensionLifeMonthCap };
export const SMALL_TAX_EXEMPT = OD.smallTaxExempt;
const capped = (value, cap) => { const claimed = safe(value); return { claimed, allowed: Math.min(claimed, cap), capped: claimed > cap, cap }; };

export function annualSettlement({ totalTaxableIncome, insurance, dependentMonths, withheld, exemptOvertime = 0, exemptLeave = 0, medical = 0, education = 0, charity = 0, pension = 0, pensionMonths = 12 }) {
  const income = safe(totalTaxableIncome);
  const ins = safe(insurance);
  const depMonths = Math.floor(safe(dependentMonths)); // caller giới hạn người × tháng (tháng ≤ 12)
  const paid = safe(withheld);
  const exOt = Math.min(income, safe(exemptOvertime));
  const exLeave = Math.min(income - exOt, safe(exemptLeave));
  const taxableIncome = income - exOt - exLeave;
  const personal = TAX.personalDeduction * 12;
  const dependent = TAX.dependentDeduction * depMonths;
  const med = capped(medical, OD.medicalYearCap);
  const edu = capped(education, OD.educationYearCap);
  const penMonths = Math.min(12, Math.max(1, Math.floor(safe(pensionMonths)) || 12));
  const pen = { ...capped(pension, OD.pensionLifeMonthCap * penMonths), months: penMonths };
  const cha = safe(charity);
  const otherDeductions = med.allowed + edu.allowed + pen.allowed + cha;
  const beforeOther = Math.max(0, taxableIncome - ins - personal - dependent);
  const assessable = Math.max(0, beforeOther - otherDeductions);
  const { total, detail } = progressiveTax(assessable, ANNUAL_BRACKETS);
  const tax = Math.round(total);
  const taxBeforeOther = Math.round(progressiveTax(beforeOther, ANNUAL_BRACKETS).total);
  const diff = tax - paid;
  return {
    income, exemptOvertime: exOt, exemptLeave: exLeave, exempt: exOt + exLeave, taxableIncome, insurance: ins, dependentMonths: depMonths, personal, dependent,
    medical: med, education: edu, pension: pen, charity: cha, otherDeductions, otherSaving: taxBeforeOther - tax,
    mustSelfFile: med.claimed > 0 || edu.claimed > 0 || cha > 0,
    assessable, tax, brackets: detail, withheld: paid, diff, status: diff > 0 ? 'pay' : diff < 0 ? 'refund' : 'even',
    smallExempt: diff > 0 && diff <= SMALL_TAX_EXEMPT
  };
}

// Hạn nộp hồ sơ quyết toán thuế TNCN của năm taxYear (kỳ quyết toán theo năm dương lịch – điểm đ.2 khoản 2 Điều 9
// NĐ 252/2026/NĐ-CP, hiệu lực 01/7/2026):
// - payer: tổ chức, cá nhân trả thu nhập – chậm nhất ngày cuối cùng của tháng thứ 03 kể từ ngày kết thúc kỳ quyết toán
//   (điểm a khoản 5 Điều 10) → 31/3 năm sau.
// - self: cá nhân có thu nhập từ tiền lương, tiền công trực tiếp quyết toán – chậm nhất ngày cuối cùng của tháng thứ 04
//   kể từ ngày kết thúc năm dương lịch (điểm c khoản 5 Điều 10) → 30/4 năm sau.
// - Ngày cuối cùng trùng ngày nghỉ theo quy định thì tính là ngày làm việc liền kề sau ngày nghỉ đó (khoản 7 Điều 3).
//   30/4 và 1/5 là ngày nghỉ lễ (điểm c, d khoản 1 Điều 112 BLLĐ 2019) nên hạn của cá nhân luôn lùi sang sau kỳ nghỉ.
//   Hàm chỉ biết thứ Bảy, Chủ nhật và hai ngày lễ này: `earliest` là ngày làm việc sớm nhất có thể, chưa tính ngày
//   nghỉ bù hay lịch hoán đổi do cơ quan có thẩm quyền thông báo (khi đó hạn còn lùi thêm).
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function nextWorkday(y, m, d) {
  const dt = new Date(y, m - 1, d);
  const off = (x) => x.getDay() === 0 || x.getDay() === 6 || (x.getMonth() === 3 && x.getDate() === 30) || (x.getMonth() === 4 && x.getDate() === 1);
  while (off(dt)) dt.setDate(dt.getDate() + 1);
  return isoDay(dt);
}
// Khả năng nghỉ bù sau kỳ lễ 30/4 – 1/5: ngày nghỉ hằng tuần trùng ngày nghỉ lễ thì được nghỉ bù vào ngày làm việc kế
// tiếp (khoản 3 Điều 111 BLLĐ 2019). Với lịch nghỉ thứ Bảy, Chủ nhật, mỗi ngày lễ rơi vào thứ Bảy/Chủ nhật có thể kéo
// theo một ngày nghỉ bù ngay sau kỳ nghỉ, khi đó hạn nộp lùi tiếp (khoản 7 Điều 3 NĐ 252/2026/NĐ-CP). Hàm chỉ nêu khả
// năng này để trang ghi "hoặc … nếu … được nghỉ bù", không khẳng định lịch nghỉ: lịch chính thức do cơ quan có thẩm
// quyền thông báo. Ví dụ 2027: 30/4 thứ Sáu, 1/5 thứ Bảy → thứ Hai 3/5 có thể là ngày nghỉ bù → hạn 04/05/2027.
// Trả về null khi cả hai ngày lễ đều rơi vào ngày thường.
function makeupAfterHoliday(y, earliest) {
  const weekend = (x) => x.getDay() === 0 || x.getDay() === 6;
  const holidays = [new Date(y, 3, 30), new Date(y, 4, 1)].filter(weekend);
  if (!holidays.length) return null;
  const dt = new Date(Number(earliest.slice(0, 4)), Number(earliest.slice(5, 7)) - 1, Number(earliest.slice(8, 10)));
  const days = [];
  for (let i = 0; i < holidays.length; i++) {
    days.push(isoDay(dt));
    do dt.setDate(dt.getDate() + 1); while (weekend(dt));
  }
  return { holidays: holidays.map(isoDay), days, deadline: isoDay(dt) };
}

/** "hoặc 04/05/2027 nếu thứ Hai 3/5 được nghỉ bù cho 1/5 (thứ Bảy)" – câu nối sau ngày `earliest`; '' khi không có khả năng nghỉ bù. */
export function makeupPhrase(makeup, lang = 'vi') {
  if (!makeup || !makeup.days?.length) return '';
  const en = lang === 'en';
  const WD = en
    ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    : ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
  const wd = (iso) => WD[new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))).getDay()];
  const dm = (iso) => `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`;
  const dmy = (iso) => iso.split('-').reverse().join('/');
  const days = makeup.days.map((d) => `${wd(d)} ${dm(d)}`).join(en ? ' and ' : ' và ');
  const hol = makeup.holidays.map((d) => `${dm(d)} (${wd(d)})`).join(en ? ' and ' : ' và ');
  return en
    ? `or ${dmy(makeup.deadline)} if ${days} ${makeup.days.length > 1 ? 'are' : 'is'} taken as compensatory leave for ${hol}`
    : `hoặc ${dmy(makeup.deadline)} nếu ${days} được nghỉ bù cho ${hol}`;
}

export function settlementDeadlines(taxYear) {
  const y = Math.trunc(Number(taxYear)) + 1;
  if (!Number.isFinite(y) || y < 2027 || y > 2100) return null; // NĐ 252/2026 có hiệu lực 01/7/2026: từ kỳ quyết toán 2026
  const payerNominal = `${y}-03-31`, selfNominal = `${y}-04-30`;
  const payer = nextWorkday(y, 3, 31), self = nextWorkday(y, 4, 30);
  return {
    taxYear: y - 1,
    payer: { nominal: payerNominal, earliest: payer, moved: payer !== payerNominal },
    // makeup: null | { holidays: [ngày lễ rơi vào thứ Bảy/Chủ nhật], days: [ngày có thể nghỉ bù], deadline: hạn nếu có nghỉ bù }
    self: { nominal: selfNominal, earliest: self, moved: true, makeup: makeupAfterHoliday(y, self) }
  };
}

// Ủy quyền cho nơi trả lương hay tự quyết toán – Điều 51 NĐ 253/2026/NĐ-CP (áp dụng kỳ tính thuế 2026):
// - sources: 'one'     chỉ có thu nhập tiền lương tại một tổ chức, HĐLĐ từ 03 tháng trở lên, đang làm việc ở đó vào
//                      thời điểm quyết toán (điểm a khoản 2);
//            'onePlus' như trên, có thêm thu nhập nơi khác bình quân tháng trong năm không quá 15 triệu đồng đã bị
//                      khấu trừ 10% (điểm b khoản 1, điểm b khoản 2);
//            'multi'   các trường hợp còn lại (từ hai nơi trả lương trở lên, đã đổi việc, đã nghỉ việc...).
// - claimsOther: có yêu cầu giảm trừ theo Điều 49 (y tế, giáo dục, từ thiện) hoặc giảm thuế theo Điều 40 → phải tự
//   quyết toán (khoản 3).
export const SIDE_INCOME_MONTHLY_LIMIT = 15_000_000; // điểm b khoản 1 Điều 51 NĐ 253/2026/NĐ-CP
export function filingAdvice({ sources = 'one', claimsOther = false } = {}) {
  const src = sources === 'onePlus' || sources === 'multi' ? sources : 'one';
  if (claimsOther) return { result: 'self', reason: 'deductions', canAuthorize: false };
  if (src === 'multi') return { result: 'self', reason: 'sources', canAuthorize: false };
  return { result: 'authorize', reason: src, canAuthorize: true };
}

export function bonusTax({ monthlyGross, bonus, insurance, dependents }) {
  const gross = safe(monthlyGross);
  const b = safe(bonus);
  const ins = safe(insurance);
  const deps = Math.floor(safe(dependents));
  const deduction = TAX.personalDeduction + TAX.dependentDeduction * deps;
  const baseAssess = Math.max(0, gross - ins - deduction);
  const withAssess = Math.max(0, gross + b - ins - deduction);
  const taxBase = Math.round(progressiveTax(baseAssess).total);
  const taxWith = Math.round(progressiveTax(withAssess).total);
  const bonusTaxAmt = taxWith - taxBase;
  return { gross, bonus: b, insurance: ins, dependents: deps, deduction, baseAssess, withAssess, taxBase, taxWith, bonusTax: bonusTaxAmt, bonusNet: b - bonusTaxAmt, effectiveRate: b > 0 ? bonusTaxAmt / b : 0 };
}
