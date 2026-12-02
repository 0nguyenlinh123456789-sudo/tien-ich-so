// Thuế suất GTGT chung theo thời điểm.
// Giảm 10% -> 8% từ 01/7/2025 đến hết 31/12/2026: Nghị quyết 204/2025/QH15, Nghị định 174/2025/NĐ-CP
// (trừ một số nhóm: viễn thông, tài chính - ngân hàng, chứng khoán, hàng hóa trong phụ lục...).
// Sau ngày này trở về 10% (Luật Thuế GTGT 48/2024/QH15) trừ khi có nghị quyết gia hạn.
export const VAT_CUT_UNTIL = new Date(2026, 11, 31, 23, 59, 59, 999); // hết 31/12/2026 (giờ địa phương)

export function vatCutActive(now = new Date()) {
  const t = now instanceof Date ? now.getTime() : NaN;
  return Number.isFinite(t) ? t <= VAT_CUT_UNTIL.getTime() : true;
}

export function currentVat(now = new Date()) {
  return vatCutActive(now) ? 0.08 : 0.1;
}

// Nhóm hàng hóa, dịch vụ đang chịu 10% nhưng KHÔNG được giảm còn 8%: NĐ 174/2025/NĐ-CP Điều 1 khoản 1 điểm a (chi tiết
// Phụ lục I) và điểm b (Phụ lục II); nghị định có hiệu lực 01/7/2025 đến hết 31/12/2026 (Điều 2 khoản 1).
// Đã kiểm tra ngày 02/12/2026: chưa tìm thấy nghị quyết, nghị định gia hạn giảm thuế GTGT sang năm 2027.
export const VAT_CUT_EXCLUDED = [
  { vi: 'Viễn thông', en: 'Telecommunications' },
  { vi: 'Hoạt động tài chính, ngân hàng, chứng khoán, bảo hiểm', en: 'Finance, banking, securities, insurance' },
  { vi: 'Kinh doanh bất động sản', en: 'Real-estate business' },
  { vi: 'Sản phẩm kim loại', en: 'Metal products' },
  { vi: 'Sản phẩm khai khoáng (trừ than)', en: 'Mining products (except coal)' },
  { vi: 'Hàng hóa, dịch vụ chịu thuế tiêu thụ đặc biệt (trừ xăng)', en: 'Goods and services subject to excise tax (except petrol)' }
];
export const VAT_CUT_SOURCE = 'https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-174-2025-nd-cp-45374/57334.htm';
