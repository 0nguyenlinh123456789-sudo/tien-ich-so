// Read money amounts as words – Vietnamese & English. Works on digit strings (supports very large numbers).

const VI_DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

function viTriple(h, t, u, full) {
  const out = [];
  if (h > 0 || full) out.push(VI_DIGITS[h], 'trăm');
  if (t === 0) {
    if (u > 0 && (h > 0 || full)) out.push('linh', VI_DIGITS[u]);
    else if (u > 0) out.push(VI_DIGITS[u]);
  } else if (t === 1) {
    out.push('mười');
    if (u === 5) out.push('lăm');
    else if (u > 0) out.push(VI_DIGITS[u]);
  } else {
    out.push(VI_DIGITS[t], 'mươi');
    if (u === 1) out.push('mốt');
    else if (u === 4) out.push('tư');
    else if (u === 5) out.push('lăm');
    else if (u > 0) out.push(VI_DIGITS[u]);
  }
  return out.join(' ');
}

function viUnit(i) {
  const base = ['', 'nghìn', 'triệu'][i % 3];
  const ty = ' tỷ'.repeat(Math.floor(i / 3)).trim();
  return [base, ty].filter(Boolean).join(' ');
}

export function integerToVietnamese(digits) {
  digits = String(digits).replace(/\D/g, '').replace(/^0+/, '');
  if (!digits) return 'không';
  const groups = [];
  for (let i = digits.length; i > 0; i -= 3) groups.unshift(digits.slice(Math.max(0, i - 3), i));
  const n = groups.length;
  const parts = [];
  groups.forEach((g, idx) => {
    const v = g.padStart(3, '0').split('').map(Number);
    const unitIndex = n - 1 - idx;
    const isZero = v[0] === 0 && v[1] === 0 && v[2] === 0;
    if (isZero) {
      // keep the "tỷ" marker when a whole billion block is empty but higher digits exist
      if (unitIndex % 3 === 0 && unitIndex > 0 && parts.length) {
        const unit = viUnit(unitIndex);
        if (!parts[parts.length - 1].endsWith('tỷ')) parts.push(unit);
      }
      return;
    }
    const full = idx > 0;
    parts.push([viTriple(v[0], v[1], v[2], full), viUnit(unitIndex)].filter(Boolean).join(' '));
  });
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const EN_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const EN_SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion'];

function enTriple(n) {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const out = [];
  if (h) out.push(EN_ONES[h], 'hundred');
  if (r) {
    if (h) out.push('and');
    if (r < 20) out.push(EN_ONES[r]);
    else out.push(EN_TENS[Math.floor(r / 10)] + (r % 10 ? '-' + EN_ONES[r % 10] : ''));
  }
  return out.join(' ');
}

export function integerToEnglish(digits) {
  digits = String(digits).replace(/\D/g, '').replace(/^0+/, '');
  if (!digits) return 'zero';
  const groups = [];
  for (let i = digits.length; i > 0; i -= 3) groups.unshift(Number(digits.slice(Math.max(0, i - 3), i)));
  const n = groups.length;
  const parts = [];
  groups.forEach((g, idx) => {
    if (!g) return;
    const scale = EN_SCALES[n - 1 - idx] || '';
    parts.push([enTriple(g), scale].filter(Boolean).join(' '));
  });
  return parts.join(' ');
}

// Cộng 1 vào chuỗi chữ số (số rất lớn vẫn đúng).
function incDigits(d) {
  const a = d.split('');
  let i = a.length - 1;
  while (i >= 0 && a[i] === '9') a[i--] = '0';
  if (i < 0) a.unshift('1');
  else a[i] = String(Number(a[i]) + 1);
  return a.join('');
}

const CURRENCY_TOKENS = '(?:vnđ|vnd|usd|us\\$|\\$|₫|đồng|dong|đ)';
const CURRENCY_EDGE = new RegExp(`^${CURRENCY_TOKENS}+|${CURRENCY_TOKENS}+$`, 'g');

/**
 * Tách số tiền người dùng gõ hoặc dán từ Excel/phần mềm kế toán:
 * "1.250.000", "1,250,000.00", "1.250.000,00 đ", "1 250 000 VND", "-500".
 * - Nhóm cuối 1–2 chữ số sau "." hoặc "," là phần lẻ (nhóm nghìn luôn đủ 3 chữ số).
 *   Có cả "." lẫn "," thì dấu xuất hiện sau cùng (một lần) là dấu thập phân.
 * - VND không có phần lẻ: phần lẻ toàn 0 bị bỏ; khác 0 thì làm tròn đến đồng (rounded = true).
 * - USD: phần lẻ là cent (làm tròn đến 2 chữ số).
 * @returns {{ ok: false } | { ok: true, negative: boolean, intPart: string, cents: number, rounded: boolean, hadFraction: boolean, ambiguous: boolean }}
 */
export function parseAmount(amount, currency = 'VND') {
  let s = String(amount ?? '').normalize('NFC').toLowerCase().replace(/[\s  ]/g, '');
  let negative = false;
  if (s.startsWith('-')) { negative = true; s = s.slice(1); }
  s = s.replace(CURRENCY_EDGE, '');
  if (!negative && s.startsWith('-')) { negative = true; s = s.slice(1); }
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return { ok: false };

  let intRaw = s;
  let frac = '';
  // "1,250.000" / "1.250,000": dấu lẫn lộn và phần lẻ ≥ 3 chữ số → có thể gõ nhầm dấu, cần báo người dùng.
  let ambiguous = false;
  const last = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','));
  if (last >= 0) {
    const sep = s[last];
    const other = sep === '.' ? ',' : '.';
    const after = s.slice(last + 1);
    const mixed = s.indexOf(sep) === last && s.includes(other) && s.indexOf(other) < last;
    // "0.995", ",5": phần trước dấu là 0 hoặc rỗng nên không thể là nhóm nghìn.
    const leadZero = /^0*$/.test(s.slice(0, last));
    if (/^\d{1,2}$/.test(after) || ((mixed || leadZero) && /^\d+$/.test(after))) {
      intRaw = s.slice(0, last);
      frac = after;
      ambiguous = mixed && after.length >= 3;
    }
  }
  let intPart = intRaw.replace(/\D/g, '').replace(/^0+(?=\d)/, '') || '0';
  let cents = 0;
  let rounded = false;
  const hadFraction = frac !== '';
  if (frac && /[1-9]/.test(frac)) {
    if (currency === 'USD') {
      cents = Math.round(Number(`0.${frac}`) * 100);
      rounded = frac.length > 2;
      if (cents >= 100) { cents = 0; intPart = incDigits(intPart); }
    } else {
      rounded = true;
      if (Number(`0.${frac}`) >= 0.5) intPart = incDigits(intPart);
    }
  }
  if (intPart === '0' && !cents) negative = false;
  return { ok: true, negative, intPart, cents, rounded, hadFraction, ambiguous };
}

/** Hiển thị lại số đã hiểu: vi "1.250.000,75", en "1,250,000.75". */
export function formatAmount(p, currency = 'VND', lang = 'vi') {
  if (!p || !p.ok) return '';
  const [g, dec] = lang === 'vi' ? ['.', ','] : [',', '.'];
  const n = p.intPart.replace(/\B(?=(\d{3})+(?!\d))/g, g) + (currency === 'USD' && p.cents ? dec + String(p.cents).padStart(2, '0') : '');
  return `${p.negative ? '-' : ''}${n} ${currency === 'VND' ? (lang === 'vi' ? 'đ' : 'VND') : 'USD'}`;
}

/**
 * @param {string|number} amount  e.g. "1250000", "1.250.000,00" or "1,250.75"
 * @param {'VND'|'USD'} currency
 * @param {'vi'|'en'} lang
 * @returns {string} '' nếu không đọc được số tiền
 */
export function moneyToWords(amount, currency = 'VND', lang = 'vi') {
  const p = parseAmount(amount, currency);
  if (!p.ok) return '';
  const { negative, intPart, cents } = p;
  let text;
  if (lang === 'vi') {
    const words = integerToVietnamese(intPart);
    if (currency === 'VND') text = `${words} đồng`;
    else text = `${words} đô la Mỹ` + (cents ? ` và ${integerToVietnamese(String(cents))} xu` : '');
    if (negative) text = 'âm ' + text;
    if (currency === 'VND' && !cents) text += ' chẵn';
  } else {
    const words = integerToEnglish(intPart);
    if (currency === 'VND') text = `${words} Vietnamese dong`;
    else text = `${words} US dollar${intPart === '1' ? '' : 's'}` + (cents ? ` and ${integerToEnglish(String(cents))} cent${cents === 1 ? '' : 's'}` : '');
    if (negative) text = 'minus ' + text;
    text += ' only';
  }
  return capitalize(text.replace(/\s+/g, ' ').trim());
}

