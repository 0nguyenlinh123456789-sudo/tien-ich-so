import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = fs.readFileSync(new URL('../src/components/tools/QrTool.astro', import.meta.url), 'utf8');
const monetization = JSON.parse(fs.readFileSync(new URL('../src/config/monetization.json', import.meta.url), 'utf8'));

// Thẻ <input>/<select> theo id trong phần HTML của QrTool.astro.
const tag = (id) => {
  const m = src.match(new RegExp(`<(input|select|textarea)[^>]*id="${id}"[^>]*>`));
  assert.ok(m, `không thấy #${id}`);
  return m[0];
};

test('QR chuyển khoản mở ra trống: không điền sẵn tài khoản ủng hộ của trang', () => {
  const acc = String(monetization.donate?.account || '');
  if (acc) assert.ok(!src.includes(acc), 'QrTool.astro không được chứa số tài khoản ủng hộ');
});

test('ô số tài khoản, số tiền, nội dung không có value mặc định; ngân hàng không chọn sẵn', () => {
  for (const id of ['qr-acc', 'qr-amt', 'qr-memo']) assert.doesNotMatch(tag(id), /\svalue=/, `#${id} có value mặc định`);
  assert.doesNotMatch(src, /selected=\{b === /, 'không chọn sẵn ngân hàng');
  assert.match(src, /<option value="">/, 'có lựa chọn trống "Chọn ngân hàng"');
});

test('không lưu số tài khoản vào trình duyệt', () => {
  assert.doesNotMatch(src, /localStorage\.setItem\([^)]*acc/i);
});
