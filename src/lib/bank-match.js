// Nhận diện ngân hàng người dùng gõ vào (hợp đồng, báo giá, portfolio) để in mã VietQR.
// resolveBankBin() trong vietqr.js so khớp gần đúng (chuỗi con) và trả BIN VietinBank khi không nhận ra, nên "Viet",
// "Việt Á" hay "Cake by VPBank" ra nhầm ngân hàng. Mã QR in ra phải đúng ngân hàng, nên ở đây chỉ nhận khớp chính xác:
// mã BIN 6 số, viết tắt thông dụng, hoặc đúng tên trong BANKS (bỏ dấu; có thể kèm "Ngân hàng", "TMCP" phía trước
// hoặc chi nhánh phía sau). Không khớp thì trả '' để nơi gọi in số tài khoản dạng chữ, không có QR.
// Để riêng một tệp nhỏ: trang portfolio không phải tải cả bộ mẫu hợp đồng.
import { BANKS } from './vietqr.js';

const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
const keyOf = (s) => fold(s).replace(/[^a-z0-9]/g, '');

const BANK_ALIASES = {
  vcb: '970436', ctg: '970415', icb: '970415', vietin: '970415', agribank: '970405', vba: '970405', tcb: '970407',
  mb: '970422', vpb: '970432', tpb: '970423', stb: '970403', hdb: '970437', eib: '970431', lpb: '970449',
  banviet: '970454', bvbank: '970454', vieta: '970427', nama: '970428', baca: '970409', donga: '970406',
  vikki: '970406', vikkibank: '970406', mbv: '970414', oceanbank: '970414', kienlong: '970452'
};

let index = null;
const bankKeys = () => {
  if (index) return index;
  index = new Map(Object.entries(BANK_ALIASES));
  for (const [bin, name] of BANKS) {
    // "Bản Việt (BVBank)" → "banvietbvbank", "banviet", "bvbank"
    const parts = [name, name.replace(/\(.*\)/, ''), (/\(([^)]*)\)/.exec(name) || [])[1]];
    for (const p of parts) {
      const k = keyOf(p);
      if (k.length >= 2 && !index.has(k)) index.set(k, bin);
    }
  }
  return index;
};

/** BIN ngân hàng nếu tên/viết tắt/BIN khớp chính xác, ngược lại ''. */
export function knownBankBin(bank) {
  const raw = String(bank || '').trim();
  if (/^\d{6}$/.test(raw)) return raw;
  const folded = fold(raw);
  const noPrefix = folded.replace(/^\s*(ngan hang|nh)\b\s*(tmcp\b\s*)?/, '');
  const noBranch = (s) => s.replace(/\s*(?:[-–,(/]|\b(?:chi nhanh|cn|pgd|phong giao dich|so giao dich)\b).*$/, '');
  const idx = bankKeys();
  for (const cand of [folded, noPrefix, noBranch(folded), noBranch(noPrefix)]) {
    const bin = idx.get(keyOf(cand));
    if (bin) return bin;
  }
  return '';
}
