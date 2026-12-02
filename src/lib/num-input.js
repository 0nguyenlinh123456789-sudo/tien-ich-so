// Đọc số người dùng gõ theo thói quen Việt Nam ("1.500.000", "12,5") hoặc quốc tế ("1,500,000", "12.5").
// Khác parseNum (format.js): giữ được số thập phân như "0.125" và trả NaN khi ô trống/không phải số,
// nên dùng cho ô nhập số tự do (phần trăm, ngoại tệ) thay vì ô tiền VND nguyên đồng.

/**
 * @param {string|number} input
 * @param {'vi'|'en'} [lang]  chỉ quyết định trường hợp mơ hồ "1.500" / "1,500" (đúng 3 chữ số sau một dấu):
 *   vi: dấu chấm = hàng nghìn, dấu phẩy = thập phân; en: ngược lại.
 * @returns {number} NaN nếu trống hoặc không đọc được
 */
export function parseLocaleNumber(input, lang = 'vi') {
  if (typeof input === 'number') return input;
  let s = String(input ?? '').replace(/[\s  ]/g, '').replace(/%$/, '');
  if (!s) return NaN;
  let sign = 1;
  if (/^[-−–]/.test(s)) { sign = -1; s = s.slice(1); } else if (s[0] === '+') s = s.slice(1);
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return NaN;
  const dots = (s.match(/\./g) || []).length, commas = (s.match(/,/g) || []).length;
  let intPart = s, frac = '';
  // "1.500.000": nhóm đầu 1–3 chữ số, các nhóm sau đúng 3 chữ số.
  const grouped = (str, sep) => { const g = str.split(sep); return g[0].length >= 1 && g[0].length <= 3 && g.slice(1).every((x) => x.length === 3); };
  if (dots && commas) {
    // Có cả hai dấu: dấu đứng sau cùng là dấu thập phân ("1.500.000,5" hoặc "1,500,000.5").
    const dec = s.lastIndexOf('.') > s.lastIndexOf(',') ? '.' : ',';
    const tho = dec === '.' ? ',' : '.';
    if ((dec === '.' ? dots : commas) !== 1) return NaN;
    [intPart, frac] = s.split(dec);
    if (!grouped(intPart, tho)) return NaN;
    intPart = intPart.split(tho).join('');
  } else if (dots || commas) {
    const sep = dots ? '.' : ',';
    const thousandsSep = lang === 'en' ? ',' : '.';
    if ((dots || commas) > 1) {
      if (!grouped(s, sep)) return NaN;
      intPart = s.split(sep).join('');
    } else {
      const [a, b] = s.split(sep);
      // "1.500": mơ hồ – theo ngôn ngữ trang. "0.500", "12.5", ".5", "1234.567": chắc chắn là thập phân.
      if (sep === thousandsSep && b.length === 3 && a.length >= 1 && a.length <= 3 && !/^0+$/.test(a)) intPart = a + b;
      else { intPart = a; frac = b; }
    }
  }
  const v = Number(`${intPart || '0'}${frac ? `.${frac}` : ''}`);
  return Number.isFinite(v) ? sign * v : NaN;
}
