// Bảng QR chuyển khoản để in dán quầy: tính nội dung và bố cục thuần (không cần canvas) để kiểm thử được.
// QrTool.astro vẽ kết quả lên <canvas> ngay trên máy người dùng. Không có tài khoản mặc định nào ở đây.

// Kích thước điểm ảnh ở 300 dpi: A6 = 105 × 148 mm, A4 = 210 × 297 mm.
export const CARD_FORMATS = [
  { id: 'a6', w: 1240, h: 1748, cols: 1, rows: 1, vi: 'A6 đứng – in dán quầy', en: 'A6 portrait – counter sign' },
  { id: 'post', w: 1080, h: 1350, cols: 1, rows: 1, vi: 'Ảnh dọc 4:5 – gửi Zalo, Facebook', en: 'Portrait 4:5 – for chat and social' },
  { id: 'a4x4', w: 2480, h: 3508, cols: 2, rows: 2, vi: 'A4 – 4 bảng, in rồi cắt', en: 'A4 – four cards to cut' }
];
export const getCardFormat = (id) => CARD_FORMATS.find((f) => f.id === id) || CARD_FORMATS[0];

const group3 = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const clip = (s, max) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t; };

/**
 * Các dòng chữ của bảng, theo thứ tự từ trên xuống. Dòng trống bị bỏ.
 * @returns {{role:'title'|'subtitle'|'bank'|'account'|'holder'|'amount'|'memo'|'footer', text:string}[]}
 */
export function qrCardLines({ shop = '', bank = '', account = '', holder = '', amount = 0, memo = '', lang = 'vi' } = {}) {
  const vi = lang !== 'en';
  const scan = vi ? 'Quét mã để chuyển khoản' : 'Scan to pay by bank transfer';
  const shopName = clip(shop, 40);
  const acc = String(account ?? '').replace(/\s/g, '');
  const amt = Number(amount);
  const lines = [];
  lines.push({ role: 'title', text: shopName || scan });
  if (shopName) lines.push({ role: 'subtitle', text: scan });
  if (bank) lines.push({ role: 'bank', text: clip(bank, 40) });
  if (acc) lines.push({ role: 'account', text: `${vi ? 'STK' : 'Account'}: ${acc}` });
  const h = clip(holder, 50).toUpperCase();
  if (h) lines.push({ role: 'holder', text: h });
  if (Number.isFinite(amt) && amt > 0) lines.push({ role: 'amount', text: `${group3(amt)} đ` });
  const m = clip(memo, 25);
  if (m) lines.push({ role: 'memo', text: `${vi ? 'Nội dung' : 'Note'}: ${m}` });
  lines.push({ role: 'footer', text: vi ? 'Mã VietQR – quét bằng ứng dụng ngân hàng' : 'VietQR code – scan with a banking app' });
  return lines;
}

// Cỡ chữ theo chiều rộng bảng; weight/màu để canvas vẽ.
const STYLE = {
  title: { k: 0.058, weight: 800, color: '#0f172a' },
  subtitle: { k: 0.034, weight: 500, color: '#475569' },
  bank: { k: 0.044, weight: 700, color: '#0f172a' },
  account: { k: 0.058, weight: 800, color: '#0f172a' },
  holder: { k: 0.04, weight: 600, color: '#0f172a' },
  amount: { k: 0.058, weight: 800, color: '#1a45b8' },
  memo: { k: 0.032, weight: 500, color: '#475569' },
  footer: { k: 0.026, weight: 500, color: '#64748b' }
};

/**
 * Bố cục một bảng rộng w, cao h: tiêu đề ở trên, mã QR ở giữa, thông tin tài khoản ở dưới, chân trang sát đáy.
 * Mã QR lấy phần chiều cao còn lại nên chữ không bao giờ đè lên mã.
 * @returns {{w:number,h:number,pad:number,qr:{x:number,y:number,size:number},texts:{role:string,text:string,x:number,y:number,size:number,weight:number,color:string,maxWidth:number}[]}}
 */
export function qrCardLayout(w, h, lines) {
  const pad = Math.round(w * 0.07);
  const gap = Math.round(w * 0.016);
  const maxWidth = w - pad * 2;
  const sized = lines.map((l) => { const s = STYLE[l.role] || STYLE.memo; const size = Math.round(w * s.k); return { ...l, size, lh: Math.round(size * 1.28), weight: s.weight, color: s.color }; });
  const top = sized.filter((l) => l.role === 'title' || l.role === 'subtitle');
  const foot = sized.filter((l) => l.role === 'footer');
  const below = sized.filter((l) => !top.includes(l) && !foot.includes(l));
  const sum = (a) => a.reduce((t, l) => t + l.lh + gap, 0);
  const free = h - pad * 2 - sum(top) - sum(below) - sum(foot) - gap * 2;
  const size = Math.max(0, Math.floor(Math.min(maxWidth, free)));
  const texts = [];
  let y = pad;
  const put = (l) => { texts.push({ role: l.role, text: l.text, x: w / 2, y: y + l.lh / 2, size: l.size, weight: l.weight, color: l.color, maxWidth }); y += l.lh + gap; };
  top.forEach(put);
  // Mã bị giới hạn bởi chiều rộng thì chia đều khoảng dư phía trên và dưới mã.
  const slack = Math.max(0, Math.floor((free - size) / 2));
  y += gap + slack;
  const qr = { x: Math.round((w - size) / 2), y, size };
  y += size + gap + slack;
  below.forEach(put);
  // Chân trang neo sát đáy.
  y = h - pad - sum(foot) + gap;
  foot.forEach(put);
  return { w, h, pad, qr, texts };
}

/** Các ô đặt bảng trên tờ in (A4 chia 4 ô A6, còn lại 1 ô). */
export function qrCardSheet(formatId) {
  const f = getCardFormat(formatId);
  const cw = Math.floor(f.w / f.cols), ch = Math.floor(f.h / f.rows);
  const cells = [];
  for (let r = 0; r < f.rows; r++) for (let c = 0; c < f.cols; c++) cells.push({ x: c * cw, y: r * ch, w: cw, h: ch });
  return { w: f.w, h: f.h, cells };
}

/** Kích thước mô-đun QR (điểm ảnh nguyên) để mã nằm gọn trong ô size, gồm lề trắng margin mô-đun mỗi bên. */
export function qrCellSize(size, moduleCount, margin = 4) {
  return Math.max(1, Math.floor(size / (moduleCount + margin * 2)));
}
