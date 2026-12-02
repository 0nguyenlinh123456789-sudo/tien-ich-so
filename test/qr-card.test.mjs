import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CARD_FORMATS, getCardFormat, qrCardLines, qrCardLayout, qrCardSheet, qrCellSize } from '../src/lib/qr-card.js';
import { memoInfo, cleanMemo, MEMO_MAX, vietQr } from '../src/lib/vietqr.js';

const full = { shop: 'Tạp hóa Cô Ba', bank: 'Vietcombank', account: '0123 456 789', holder: 'nguyen van a', amount: 150000, memo: 'DH123 Nguyen Van A', lang: 'vi' };

test('bảng QR: đủ các dòng theo thứ tự, tên chủ tài khoản viết hoa, số tiền có dấu chấm nghìn', () => {
  const lines = qrCardLines(full);
  assert.deepEqual(lines.map((l) => l.role), ['title', 'subtitle', 'bank', 'account', 'holder', 'amount', 'memo', 'footer']);
  const by = Object.fromEntries(lines.map((l) => [l.role, l.text]));
  assert.equal(by.title, 'Tạp hóa Cô Ba');
  assert.equal(by.account, 'STK: 0123456789');
  assert.equal(by.holder, 'NGUYEN VAN A');
  assert.equal(by.amount, '150.000 đ');
  assert.equal(by.memo, 'Nội dung: DH123 Nguyen Van A');
});

test('bảng QR: bỏ dòng trống (không tên cửa hàng, không số tiền, không nội dung); không có tài khoản mặc định', () => {
  const lines = qrCardLines({ bank: 'MB Bank', account: '999', lang: 'vi' });
  assert.deepEqual(lines.map((l) => l.role), ['title', 'bank', 'account', 'footer']);
  assert.equal(lines[0].text, 'Quét mã để chuyển khoản');
  assert.deepEqual(qrCardLines().map((l) => l.role), ['title', 'footer']);
  assert.equal(qrCardLines({ amount: 0 }).some((l) => l.role === 'amount'), false);
  assert.equal(qrCardLines({ amount: 'abc' }).some((l) => l.role === 'amount'), false);
  assert.equal(qrCardLines({ amount: 1234567 }).find((l) => l.role === 'amount').text, '1.234.567 đ');
});

test('bảng QR tiếng Anh và chuỗi quá dài bị rút gọn', () => {
  const lines = qrCardLines({ ...full, lang: 'en', shop: 'x'.repeat(80) });
  assert.equal(lines.find((l) => l.role === 'account').text, 'Account: 0123456789');
  assert.ok(lines[0].text.length <= 40 && lines[0].text.endsWith('…'));
});

test('bố cục: mọi khổ đều giữ chữ và mã trong khung, chữ không đè lên mã, mã đủ lớn', () => {
  for (const f of CARD_FORMATS) {
    const sheet = qrCardSheet(f.id);
    assert.equal(sheet.cells.length, f.cols * f.rows);
    for (const cell of sheet.cells) {
      assert.ok(cell.x + cell.w <= sheet.w && cell.y + cell.h <= sheet.h);
      for (const data of [full, { bank: 'ACB', account: '1' }]) {
        const lay = qrCardLayout(cell.w, cell.h, qrCardLines(data));
        const { qr } = lay;
        assert.ok(qr.size >= cell.w * 0.45, `${f.id}: mã ${qr.size}px trên bảng ${cell.w}px`);
        assert.ok(qr.x >= lay.pad && qr.x + qr.size <= cell.w - lay.pad);
        let prevBottom = -Infinity;
        for (const t of lay.texts) {
          const top = t.y - t.size * 0.64, bottom = t.y + t.size * 0.64;
          assert.ok(top >= lay.pad - 1 && bottom <= cell.h - lay.pad + 1, `${f.id}/${t.role} trong khung`);
          assert.ok(bottom <= qr.y || top >= qr.y + qr.size, `${f.id}/${t.role} không đè mã`);
          assert.ok(top >= prevBottom - 1, `${f.id}/${t.role} không đè dòng trước`);
          prevBottom = bottom;
          assert.equal(t.maxWidth, cell.w - lay.pad * 2);
        }
      }
    }
  }
});

test('khổ in: A6 300 dpi, tờ A4 chia 4 bảng; mô-đun QR là số nguyên và mã nằm gọn trong ô', () => {
  assert.deepEqual([getCardFormat('a6').w, getCardFormat('a6').h], [1240, 1748]);
  assert.equal(qrCardSheet('a4x4').cells.length, 4);
  assert.equal(getCardFormat('khong-co').id, 'a6');
  const cs = qrCellSize(818, 37, 2);
  assert.ok(Number.isInteger(cs) && cs >= 1 && cs * (37 + 4) <= 818);
  assert.equal(qrCellSize(10, 177, 4), 1);
});

// ---- qr-3: cảnh báo cắt nội dung ----
test('nội dung chuyển khoản dài hơn 25 ký tự: báo bị cắt và phần bị mất (mã đơn 12345 chỉ còn 12)', () => {
  const mi = memoInfo('Thanh toán đơn hàng số 12345 ngày 01/12');
  assert.equal(MEMO_MAX, 25);
  assert.equal(mi.truncated, true);
  assert.equal(mi.text, 'Thanh toan don hang so 12');
  assert.equal(mi.dropped, '345 ngay 01 12');
  assert.equal(mi.text, cleanMemo('Thanh toán đơn hàng số 12345 ngày 01/12'));
  assert.ok(vietQr({ bin: '970436', account: '123', memo: 'Thanh toán đơn hàng số 12345 ngày 01/12' }).includes('0825Thanh toan don hang so 12'));
});

test('nội dung vừa đủ hoặc ngắn hơn 25 ký tự: không cảnh báo; để trống: độ dài 0', () => {
  const ok = memoInfo('DH12345 Nguyễn Văn A');
  assert.deepEqual([ok.truncated, ok.text, ok.length, ok.dropped], [false, 'DH12345 Nguyen Van A', 20, '']);
  assert.equal(memoInfo('a'.repeat(25)).truncated, false);
  assert.equal(memoInfo('a'.repeat(26)).truncated, true);
  assert.deepEqual([memoInfo('').length, memoInfo(null).truncated, memoInfo('   ').text], [0, false, '']);
  // Ký tự đặc biệt đổi thành khoảng trắng trước khi đếm
  assert.equal(memoInfo('Đơn #12/2026!').text, 'Don 12 2026');
});

test('QrTool: có ô tên cửa hàng không điền sẵn, nút tải bảng QR, và dùng memoInfo để cảnh báo', () => {
  const src = fs.readFileSync(new URL('../src/components/tools/QrTool.astro', import.meta.url), 'utf8');
  const shop = src.match(/<input[^>]*id="qr-shop"[^>]*>/);
  assert.ok(shop);
  assert.doesNotMatch(shop[0], /\svalue=/);
  assert.match(src, /data-card\b/);
  assert.match(src, /memoInfo\(/);
  assert.doesNotMatch(src, /localStorage\.setItem\([^)]*(shop|holder|memo|amount)/i);
});
