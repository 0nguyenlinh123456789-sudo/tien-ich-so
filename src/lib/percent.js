// Các phép tính phần trăm của công cụ "Tính phần trăm" + công thức diễn giải bằng số người dùng nhập.

/** Thứ tự các dòng trên trang. a, b là hai ô nhập của mỗi dòng. */
export const PERCENT_ROWS = ['of', 'ratio', 'change', 'discount', 'add', 'orig', 'net'];

/**
 * @param {string} row
 *   of       – a% của b
 *   ratio    – a là bao nhiêu % của b
 *   change   – từ a lên/xuống b: tăng giảm bao nhiêu %
 *   discount – giá a giảm b%
 *   add      – a cộng thêm b%
 *   orig     – giá sau khi giảm b% là a → giá gốc
 *   net      – a đã gồm b% cộng thêm (thuế, phí) → số trước khi cộng
 * @returns {{ value: number, pct: boolean, part?: number } | null} null khi không tính được (thiếu số, chia cho 0)
 *   part = phần chênh: tiền được giảm (discount, orig) hoặc phần cộng thêm (add, net)
 */
export function percentCalc(row, a, b) {
  a = Number(a); b = Number(b);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  let r = null;
  if (row === 'of') r = { value: (a * b) / 100, pct: false };
  else if (row === 'ratio') r = b === 0 ? null : { value: (a / b) * 100, pct: true };
  else if (row === 'change') r = a === 0 ? null : { value: ((b - a) / a) * 100, pct: true };
  else if (row === 'discount') r = { value: a * (1 - b / 100), pct: false, part: (a * b) / 100 };
  else if (row === 'add') r = { value: a * (1 + b / 100), pct: false, part: (a * b) / 100 };
  else if (row === 'orig') r = b >= 100 ? null : { value: a / (1 - b / 100), pct: false, part: a / (1 - b / 100) - a };
  else if (row === 'net') r = b <= -100 ? null : { value: a / (1 + b / 100), pct: false, part: a - a / (1 + b / 100) };
  return r && Number.isFinite(r.value) ? r : null;
}

/**
 * Công thức đã thay số, vd "1.500.000 × 20 ÷ 100 = 300.000". '' khi không tính được.
 * @param {(n: number) => string} fmt  hàm định dạng số
 */
export function percentFormula(row, a, b, fmt = String, lang = 'vi') {
  const r = percentCalc(row, a, b);
  if (!r) return '';
  const vi = lang !== 'en';
  const A = fmt(Number(a)), B = fmt(Number(b)), V = fmt(r.value), P = r.part === undefined ? '' : fmt(r.part);
  switch (row) {
    case 'of': return `${B} × ${A} ÷ 100 = ${V}`;
    case 'ratio': return `${A} ÷ ${B} × 100 = ${V}%`;
    case 'change': return `(${B} − ${A}) ÷ ${A} × 100 = ${r.value > 0 ? '+' : ''}${V}%`;
    case 'discount': return `${A} × (100 − ${B}) ÷ 100 = ${V} (${vi ? 'được giảm' : 'you save'} ${P})`;
    case 'add': return `${A} × (100 + ${B}) ÷ 100 = ${V} (${vi ? 'phần cộng thêm' : 'added'} ${P})`;
    case 'orig': return `${A} ÷ (100 − ${B}) × 100 = ${V} (${vi ? 'đã giảm' : 'discount was'} ${P})`;
    case 'net': return `${A} ÷ (100 + ${B}) × 100 = ${V} (${vi ? 'phần cộng thêm' : 'added part'} ${P})`;
    default: return '';
  }
}
