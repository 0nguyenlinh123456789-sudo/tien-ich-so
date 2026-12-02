// Xuất Word (.doc) – studio-10. File .doc ở đây là HTML mà Word, WPS, LibreOffice mở được. Bộ đọc HTML của Word
// không dựng flex, grid và SVG, nên:
// - CV: không gửi bản xem trước (mẫu nào cũng dùng flex/grid/SVG) mà dựng lại từ nội dung ô nhập liệu thành một
//   bản chữ một cột chỉ gồm tiêu đề, đoạn văn, danh sách và bảng (cvWordBody).
// - Hợp đồng, báo giá: bản xem trước vốn là đoạn văn + bảng, chỉ cần gỡ flex và đổi mã QR (SVG) thành ảnh hoặc bỏ
//   (toWordFriendlyHtml).
import { escapeHtml as e } from './format.js';

const lines = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
const list = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
const rows = (s) => lines(s).map((l) => l.split('|').map((x) => x.trim()));
const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v : d);

// Những khai báo CSS mà Word bỏ qua hoặc dựng sai khi mở HTML.
const DROP_PROP = /^(?:align-(?:items|content|self)|justify-(?:content|items|self)|gap|row-gap|column-gap|flex(?:-[a-z]+)?|grid(?:-[a-z]+)*|order|box-shadow|transform(?:-origin)?|backdrop-filter|filter|transition|position|inset|top|right|bottom|left|z-index|overflow(?:-[xy])?|object-fit|aspect-ratio|min-height)$/;
const cleanStyle = (css) => css.split(';').map((d) => d.trim()).filter((d) => {
  const i = d.indexOf(':');
  if (i < 1) return false;
  const prop = d.slice(0, i).trim().toLowerCase(), val = d.slice(i + 1).trim().toLowerCase();
  if (DROP_PROP.test(prop)) return false;
  if (prop === 'display' && /^(?:inline-)?(?:flex|grid)$/.test(val)) return false;
  return true;
}).join(';');

/**
 * Bản HTML mà Word dựng được: bỏ <script>, thuộc tính chỉnh sửa của thanh công cụ, flex/grid và các thuộc tính
 * trình bày Word không hiểu. SVG (mã QR) được bỏ cùng khung bọc chỉ chứa nó, trừ khi nơi gọi đã đổi SVG thành <img>
 * trước đó. Chú thích "(QUÉT MÃ VIETQR)" cũng bỏ khi không còn mã QR nào trong văn bản.
 */
export function toWordFriendlyHtml(html) {
  let out = String(html || '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<div\b[^>]*>\s*<svg\b[\s\S]*?<\/svg>\s*<\/div>/gi, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
    .replace(/\s(?:contenteditable|data-cv-sel|data-cv-hover)="[^"]*"/g, '')
    .replace(/\sstyle="([^"]*)"/gi, (_, css) => {
      const kept = cleanStyle(css);
      return kept ? ` style="${kept}"` : '';
    });
  if (!/<img\b/i.test(out)) out = out.replace(/\s*\((?:QUÉT MÃ VIETQR|SCAN THE VIETQR CODE)\)/g, '');
  return out;
}

// ---------- Ảnh PNG cho Word ----------
// Mở HTML có ảnh data URI, Word bỏ qua width/height (cả thuộc tính lẫn CSS) và đặt ảnh theo cỡ tự nhiên = số điểm ảnh
// chia cho mật độ ghi trong file (đã đo bằng Word 16: PNG 400 px không ghi mật độ → 300 pt; ghi 384 dpi → 75 pt).
// Vì vậy ảnh mã QR vẽ gấp 4 lần cho nét và được ghi 384 dpi vào khối pHYs để hiện đúng cỡ 1/4.
let crcTable = null;
const crc32 = (bytes) => {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};
const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/**
 * Ghi mật độ (dpi) vào khối pHYs của file PNG, đặt ngay sau IHDR; khối pHYs cũ (nếu có) bị thay. Không phải PNG
 * thì trả nguyên.
 * @param {Uint8Array} bytes
 * @returns {Uint8Array}
 */
export function setPngDpi(bytes, dpi) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (b.length < 33 || PNG_SIG.some((x, i) => b[i] !== x)) return b;
  const ppm = Math.max(1, Math.round((Number(dpi) || 96) / 0.0254)); // điểm ảnh trên mét
  const body = [0x70, 0x48, 0x59, 0x73, ...u32(ppm), ...u32(ppm), 1]; // "pHYs", x, y, đơn vị = mét
  const phys = [...u32(9), ...body, ...u32(crc32(body))];
  const parts = [b.subarray(0, 8)];
  let size = 8;
  for (let at = 8; at + 12 <= b.length;) {
    const len = ((b[at] << 24) | (b[at + 1] << 16) | (b[at + 2] << 8) | b[at + 3]) >>> 0;
    const type = String.fromCharCode(b[at + 4], b[at + 5], b[at + 6], b[at + 7]);
    const end = Math.min(b.length, at + 12 + len);
    if (type !== 'pHYs') { parts.push(b.subarray(at, end)); size += end - at; }
    if (type === 'IHDR') { parts.push(Uint8Array.from(phys)); size += phys.length; }
    at = end;
  }
  const out = new Uint8Array(size);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

/** Như setPngDpi nhưng cho data URL base64 ("data:image/png;base64,…"); chuỗi khác thì trả nguyên. */
export function pngDataUrlWithDpi(dataUrl, dpi) {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m) return dataUrl;
  const bin = atob(m[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const out = setPngDpi(bytes, dpi);
  let s = '';
  for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode(...out.subarray(i, i + 0x8000));
  return 'data:image/png;base64,' + btoa(s);
}

/** Vỏ tài liệu Word: khổ A4, lề 2 cm, mở ở chế độ Print Layout (không phải Web Layout). bodyHtml đã phải an toàn. */
export function wordDocument(bodyHtml, { title = '', font = `'Times New Roman',Times,serif`, fontSize = '13pt' } = {}) {
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${e(title)}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->
<style>
@page WordSection1 { size: 595.3pt 841.9pt; margin: 2cm 2cm 2cm 2cm; }
div.WordSection1 { page: WordSection1; }
body { font-family: ${font}; font-size: ${fontSize}; line-height: 1.45; color: #000; }
table { border-collapse: collapse; }
td, th { vertical-align: top; }
</style></head><body><div class="WordSection1">${bodyHtml}</div></body></html>`;
}

/**
 * CV dạng chữ cho Word, dựng từ nội dung ô nhập liệu (cùng cú pháp với các mẫu CV: "Thời gian | Công ty | Vị trí |
 * Thành tích; …"). Một cột, không ảnh, không biểu tượng; mục trống thì không in. Mọi giá trị đều qua escapeHtml.
 */
export function cvWordBody(v = {}, lang = 'vi') {
  const vi = lang !== 'en';
  const T = vi
    ? { summary: 'Giới thiệu', exp: 'Kinh nghiệm làm việc', edu: 'Học vấn', skills: 'Kỹ năng', lang: 'Ngoại ngữ', cert: 'Chứng chỉ & Giải thưởng' }
    : { summary: 'Profile', exp: 'Experience', edu: 'Education', skills: 'Skills', lang: 'Languages', cert: 'Certificates & Awards' };
  const c = hex(v.color, '#111827');
  const h = (t) => `<h2 style="font-size:12pt;text-transform:uppercase;color:${c};border-bottom:1pt solid ${c};padding-bottom:2pt;margin:14pt 0 6pt">${t}</h2>`;
  const p = (inner, style = '') => `<p style="margin:0 0 4pt;${style}">${inner}</p>`;
  const ul = (items) => (items.length ? `<ul style="margin:2pt 0 6pt 18pt;padding:0">${items.map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : '');
  const split = (d) => String(d || '').split(';').map((x) => x.trim()).filter(Boolean);
  const twoCol = (left, right) => `<tr><td style="width:27%;padding:0 8pt 6pt 0;color:#444">${left}</td><td style="width:73%;padding:0 0 6pt 0">${right}</td></tr>`;
  const table = (trs) => (trs.length ? `<table width="100%" cellspacing="0" cellpadding="0" style="width:100%;border:0">${trs.join('')}</table>` : '');

  const contact = [v.email, v.phone, v.address, v.website].map((x) => String(x || '').trim()).filter(Boolean).map(e).join(' &nbsp;|&nbsp; ');
  const exp = rows(v.experience).map(([period, company, role, detail]) => {
    const head = [role && `<b>${e(role)}</b>`, company && e(company)].filter(Boolean).join(', ');
    const items = split(detail);
    return twoCol(e(period || ''), p(head) + (items.length > 1 ? ul(items) : items.length ? p(e(items[0])) : ''));
  });
  const edu = rows(v.education).map(([period, school, major, note]) => {
    const head = [school && `<b>${e(school)}</b>`, major && e(major)].filter(Boolean).join(' – ');
    return twoCol(e(period || ''), p(head) + (note ? p(e(note)) : ''));
  });
  const skills = list(v.skills).map((s) => s.split(':')[0].trim()).filter(Boolean);
  const langs = list(v.languages);
  const certs = lines(v.certificates);

  return [
    `<h1 style="font-size:22pt;margin:0 0 2pt;color:${c}">${e(v.fullName || '')}</h1>`,
    v.title ? p(e(v.title), 'font-size:13pt;color:#333') : '',
    contact ? p(contact, 'font-size:10.5pt;color:#444') : '',
    String(v.summary || '').trim() ? h(T.summary) + p(e(String(v.summary).trim())) : '',
    exp.length ? h(T.exp) + table(exp) : '',
    edu.length ? h(T.edu) + table(edu) : '',
    skills.length ? h(T.skills) + p(skills.map(e).join(', ')) : '',
    langs.length ? h(T.lang) + p(langs.map(e).join(', ')) : '',
    certs.length ? h(T.cert) + ul(certs) : ''
  ].join('');
}
