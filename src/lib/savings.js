// Trần lãi suất tiền gửi VND của tổ chức (trừ TCTD) và cá nhân.
// Căn cứ: Quyết định 2411/QĐ-NHNN ngày 01/11/2024 (theo Thông tư 48/2024/TT-NHNN), Điều 1:
//   khoản 1 – không kỳ hạn và kỳ hạn dưới 1 tháng: tối đa 0,5%/năm;
//   khoản 2 – kỳ hạn từ 1 tháng đến dưới 6 tháng: tối đa 4,75%/năm; riêng Quỹ tín dụng nhân dân và
//             Tổ chức tài chính vi mô: tối đa 5,25%/năm.
// Hiệu lực từ 20/11/2024 (Điều 2), thay Quyết định 1124/QĐ-NHNN năm 2023. Kỳ hạn từ 6 tháng trở lên không có trần.
// Đã đối chiếu toàn văn ngày 01/12/2026 (caselaw.vn ghi "Đang có hiệu lực"); nếu NHNN ban hành quyết định mới, sửa tại đây
// và trong case 'savings' của src/lib/seo-content.js.
export const DEPOSIT_CAPS = {
  doc: '2411/QĐ-NHNN',
  from: '20/11/2024',
  under1m: 0.5,
  under6m: 4.75,
  under6mQtdnd: 5.25
};

/**
 * Trần áp dụng cho một kỳ hạn (tháng).
 * @returns {{ bank: number, qtdnd: number } | null} null = kỳ hạn từ 6 tháng, không có trần
 */
export function depositCap(termMonths) {
  const t = Number(termMonths);
  if (!(t >= 0) || t >= 6) return null;
  if (t < 1) return { bank: DEPOSIT_CAPS.under1m, qtdnd: DEPOSIT_CAPS.under1m };
  return { bank: DEPOSIT_CAPS.under6m, qtdnd: DEPOSIT_CAPS.under6mQtdnd };
}

/**
 * So lãi suất nhập với trần.
 * @returns {{ level: 'ok' | 'qtdnd' | 'over', cap: {bank:number, qtdnd:number} | null }}
 *   'qtdnd' = vượt trần ngân hàng nhưng còn trong trần quỹ tín dụng nhân dân/TCTCVM; 'over' = vượt mọi trần.
 */
export function checkDepositRate(termMonths, ratePct) {
  const cap = depositCap(termMonths);
  const r = Number(ratePct);
  if (!cap || !Number.isFinite(r) || r <= cap.bank) return { level: 'ok', cap };
  return { level: r <= cap.qtdnd ? 'qtdnd' : 'over', cap };
}

// "10 triệu", "1,5 tỷ" – tiền ngắn gọn cho tiêu đề.
const shortVnd = (n) => {
  const x = Number(n) || 0;
  if (x >= 1e9) return `${String(+(x / 1e9).toFixed(2)).replace('.', ',')} tỷ`;
  if (x >= 1e6) return `${String(+(x / 1e6).toFixed(2)).replace('.', ',')} triệu`;
  return `${x.toLocaleString('vi-VN')} đồng`;
};

/**
 * Tiêu đề trang (thẻ <title>, ≤ 62 ký tự) cho bản ghi 'savings' có lãi suất vượt trần (kỳ hạn 1 đến dưới 6 tháng):
 * không ngụ ý mức vượt trần có sẵn. null = bản ghi trong trần hoặc kỳ hạn từ 6 tháng, giữ tiêu đề cũ.
 */
export function savingsTitle({ p, t, r }) {
  const c = checkDepositRate(t, r);
  if (c.level === 'ok' || Number(t) < 1) return null;
  const pc = (x) => String(x).replace('.', ',');
  return `Gửi ${shortVnd(p)} kỳ hạn ${t} tháng lãi ${pc(r)}% được không? Trần ${pc(c.cap.bank)}%`;
}

// Giới hạn tính toán (không phải quy định): tổng thời gian gửi tối đa 50 năm (bằng max của ô nhập), một kỳ hạn tối đa
// 600 tháng → nhiều nhất 600 kỳ.
export const MAX_SAVINGS_YEARS = 50;
export const MAX_SAVINGS_TERM_MONTHS = 600;

/**
 * Lịch gửi tiết kiệm theo kỳ hạn (lãi đơn trong từng kỳ: gốc × lãi suất năm × số tháng ÷ 12).
 * @param {object} q
 * @param {number} q.p       tiền gửi
 * @param {number} q.r       lãi suất %/năm
 * @param {number} q.t       kỳ hạn (tháng)
 * @param {number} [q.years] tổng thời gian gửi (năm) khi gửi nhiều kỳ
 * @param {boolean} [q.once] chỉ gửi đúng 1 kỳ hạn
 * @param {boolean} [q.roll] đáo hạn nhập lãi vào gốc gửi tiếp (lãi kép theo kỳ); false = lãi lĩnh ra, gốc gửi lại
 * @returns {{ terms: number, months: number, rows: { k: number, month: number, interest: number, balance: number }[], end: number, interest: number, roll: boolean }}
 */
export function savingsSchedule({ p, r, t, years = 1, once = false, roll = true }) {
  const P = Math.max(0, Number(p) || 0);
  const rate = Math.max(0, Number(r) || 0) / 100;
  // Clamp to the form's own limits (50 years; a term of at most 50 years): the loop below runs once per term, so
  // ?y=99999 or ?t=0.0001 taken from the URL would otherwise build millions of rows and freeze the tab.
  const tNum = Number(t), yNum = Number(years);
  const term = Number.isNaN(tNum) ? 1 : Math.min(MAX_SAVINGS_TERM_MONTHS, Math.max(1, Math.round(tNum)));
  const yrs = Math.min(MAX_SAVINGS_YEARS, yNum || 1);
  const capped = yNum > MAX_SAVINGS_YEARS || tNum > MAX_SAVINGS_TERM_MONTHS;
  const compounding = !once && Boolean(roll);
  const terms = once ? 1 : Math.max(0, Math.floor((yrs * 12) / term));
  let bal = P, paid = 0;
  const rows = [];
  for (let k = 1; k <= terms; k++) {
    const interest = ((compounding ? bal : P) * rate * term) / 12;
    if (compounding) bal += interest; else paid += interest;
    rows.push({ k, month: k * term, interest, balance: compounding ? bal : P + paid });
  }
  const end = compounding ? bal : P + paid;
  return { terms, term, months: terms * term, rows, end, interest: end - P, roll: compounding, capped };
}
