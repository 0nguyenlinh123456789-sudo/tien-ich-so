// Thuộc tính bàn phím và tự điền cho ô nhập của CV, hợp đồng và portfolio (mob-7): điện thoại hiện đúng bàn phím
// (số, email, @, /) và trình duyệt gợi ý họ tên, email, số điện thoại đã lưu. Khai báo riêng trên field
// (type, inputmode, autocomplete) luôn được ưu tiên; phần còn lại suy từ tên ô và kiểu dữ liệu.

const BY_NAME = {
  fullName: { autocomplete: 'name' },
  name: { autocomplete: 'name' },
  title: { autocomplete: 'organization-title' },
  email: { type: 'email', inputmode: 'email', autocomplete: 'email' },
  phone: { type: 'tel', inputmode: 'tel', autocomplete: 'tel' },
  bookingPhone: { type: 'tel', inputmode: 'tel', autocomplete: 'tel' },
  address: { autocomplete: 'street-address' },
  website: { inputmode: 'url', autocomplete: 'url' },
  paymentLink: { inputmode: 'url', autocomplete: 'off' },
  // Số tài khoản: bàn phím số, không cho trình duyệt gợi ý số đã lưu từ trang khác.
  bankAccount: { inputmode: 'numeric', autocomplete: 'off' },
  payAccount: { inputmode: 'numeric', autocomplete: 'off' }
};

const TOKEN = /^[a-z][a-z0-9-]*$/;

/**
 * @param {{ name?: string, type?: string, default?: unknown, inputmode?: string, autocomplete?: string }} fd
 * @returns {{ type: string, inputmode?: string, autocomplete?: string }}
 */
export function fieldInputAttrs(fd = {}) {
  const name = String(fd.name || '');
  let guess = BY_NAME[name] || {};
  if (!BY_NAME[name]) {
    if (/Phone$/.test(name)) guess = { type: 'tel', inputmode: 'tel' }; // aPhone, bPhone: số của các bên trong hợp đồng
    else if (/Email$/.test(name)) guess = { type: 'email', inputmode: 'email' };
  }
  const type = fd.type || guess.type || 'text';
  let inputmode = fd.inputmode || guess.inputmode || '';
  if (!inputmode) {
    if (type === 'number') inputmode = 'decimal';
    // Ô chữ có giá trị mẫu toàn chữ số (tiền thuê 5000000, diện tích 30…): bàn phím số có dấu thập phân.
    else if (type === 'text' && /^\d+$/.test(String(fd.default ?? ''))) inputmode = 'decimal';
  }
  const out = { type };
  if (inputmode) out.inputmode = inputmode;
  const autocomplete = fd.autocomplete || guess.autocomplete || '';
  if (autocomplete) out.autocomplete = autocomplete;
  return out;
}

/** Chuỗi thuộc tính để ghép vào thẻ <input>: ` type="email" inputmode="email" autocomplete="email"`. */
export function fieldAttrString(fd) {
  return Object.entries(fieldInputAttrs(fd))
    .filter(([, v]) => TOKEN.test(String(v)))
    .map(([k, v]) => ` ${k}="${v}"`)
    .join('');
}
