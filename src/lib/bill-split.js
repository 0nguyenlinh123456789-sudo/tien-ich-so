// Chia tiền hóa đơn nhóm (VND, không có số lẻ) – dùng cho trang tiếng Việt của công cụ "tip".
// Thứ tự tính giống cách ghi trên hóa đơn nhà hàng ("giá chưa gồm phí phục vụ và VAT"):
//   phí phục vụ = tiền món × %; VAT = (tiền món + phí phục vụ) × %; tổng = tiền món + phí phục vụ + VAT + tiền tip thêm.
// Thuế suất VAT không đặt ở đây: giao diện lấy mức hiện hành theo ngày từ src/lib/vat.js và để người dùng chọn theo hóa đơn.

const int = (x) => Math.max(0, Math.round(Number(x) || 0));
const pct = (x) => Math.min(100, Math.max(0, Number(x) || 0));

/**
 * @param {object} o
 * @param {number} o.subtotal   tiền món (đồng)
 * @param {number} [o.servicePct] phí phục vụ, % trên tiền món
 * @param {number} [o.vatPct]   VAT, % trên (tiền món + phí phục vụ); 0 nếu hóa đơn đã gồm thuế
 * @param {number} [o.extra]    tiền tip / khoản thêm (đồng), không chịu phí và thuế
 * @param {number} [o.people]   số người chia đều (≥ 1)
 * @param {number} [o.roundTo]  làm tròn LÊN phần mỗi người tới bội số này (0 hoặc 1 = tới đồng; 1000 = tới nghìn)
 * @returns {{ subtotal:number, service:number, vat:number, extra:number, total:number, people:number, each:number, collected:number, surplus:number }}
 *   each × people = collected ≥ total; surplus = collected − total (tiền dư do làm tròn lên).
 */
export function splitBill({ subtotal, servicePct = 0, vatPct = 0, extra = 0, people = 1, roundTo = 0 } = {}) {
  const sub = int(subtotal);
  const service = Math.round((sub * pct(servicePct)) / 100);
  const vat = Math.round(((sub + service) * pct(vatPct)) / 100);
  const tip = int(extra);
  const total = sub + service + vat + tip;
  const n = Math.min(1000, Math.max(1, Math.floor(Number(people) || 1)));
  const step = Math.max(1, int(roundTo));
  const each = Math.ceil(total / (n * step)) * step;
  const collected = each * n;
  return { subtotal: sub, service, vat, extra: tip, total, people: n, each, collected, surplus: collected - total };
}
