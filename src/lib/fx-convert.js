// Quy đổi theo bảng tỷ giá Vietcombank trong src/data/fx.json (scripts/fetch-fx.mjs đọc feed XML công khai):
//   buy      = giá ngân hàng MUA ngoại tệ TIỀN MẶT (null khi bảng không niêm yết, feed ghi "-")
//   transfer = giá ngân hàng MUA ngoại tệ CHUYỂN KHOẢN
//   sell     = giá ngân hàng BÁN ngoại tệ (bảng chỉ có một giá bán)
// Không suy diễn giá nào không có trong bảng.
const rate = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);

/**
 * Bán `amount` ngoại tệ cho ngân hàng, nhận VND.
 * @returns {{ cash: number|null, transfer: number|null, cashRate: number|null, transferRate: number|null }}
 *   cash = null khi bảng không có giá mua tiền mặt cho ngoại tệ này.
 */
export function foreignToVnd(r, amount) {
  const x = Number(amount);
  const cashRate = rate(r?.buy), transferRate = rate(r?.transfer);
  const ok = Number.isFinite(x) && x >= 0;
  return {
    cash: ok && cashRate ? x * cashRate : null,
    transfer: ok && transferRate ? x * transferRate : null,
    cashRate,
    transferRate
  };
}

/**
 * Dùng `amount` VND mua ngoại tệ của ngân hàng (giá bán).
 * @returns {{ foreign: number|null, sellRate: number|null }}
 */
export function vndToForeign(r, amount) {
  const x = Number(amount);
  const sellRate = rate(r?.sell);
  return { foreign: Number.isFinite(x) && x >= 0 && sellRate ? x / sellRate : null, sellRate };
}
