import { currentVat } from './vat.js';

// Residential retail tariff, VND/kWh before VAT: Quyết định 2892/QĐ-BCT ngày 31/10/2026 (Bộ Công Thương),
// Điều 1 + Phụ lục mục 4 "Giá bán lẻ điện cho sinh hoạt"; Điều 3: áp dụng từ ngày 01/11/2026.
// 5-tier structure per Quyết định 14/2025/QĐ-TTg. Source read: evn.com.vn (scan of the signed decision).
export const ELECTRIC_TARIFF = { doc: '2892/QĐ-BCT', signed: '31/10/2026', from: '2026-11-01' };
export const ELECTRIC_TIERS = [
  { from: 0, to: 100, price: 1901 },
  { from: 101, to: 200, price: 2289 },
  { from: 201, to: 400, price: 2894 },
  { from: 401, to: 700, price: 3456 },
  { from: 701, to: Infinity, price: 3844 }
];

// Previous 6-tier tariff, Quyết định 1279/QĐ-BCT (10/05/2025 – 31/10/2026). Kept only for the old/new comparison.
export const ELECTRIC_TIERS_2025 = [
  { from: 0, to: 50, price: 1984 },
  { from: 51, to: 100, price: 2050 },
  { from: 101, to: 200, price: 2380 },
  { from: 201, to: 300, price: 2998 },
  { from: 301, to: 400, price: 3350 },
  { from: 401, to: Infinity, price: 3460 }
];

export const TOP_TIER = ELECTRIC_TIERS[ELECTRIC_TIERS.length - 1];

export function electricBill(kwh, vat = currentVat(), tiers = ELECTRIC_TIERS) {
  let left = Math.max(0, Number(kwh) || 0);
  let prev = 0;
  const rows = tiers.map((t, i) => {
    const cap = t.to === Infinity ? Infinity : t.to - prev;
    const used = Math.min(left, cap);
    left -= used;
    prev = t.to;
    return { tier: i + 1, kwh: used, price: t.price, amount: used * t.price };
  });
  const subtotal = rows.reduce((s, r) => s + r.amount, 0);
  const tax = subtotal * vat;
  return { rows, subtotal, tax, total: subtotal + tax };
}

// Same kWh on the new vs the old (pre-01/11/2026) tariff: diff > 0 means the new bill is higher.
export function compareTariffs(kwh, vat = currentVat()) {
  const now = electricBill(kwh, vat).total, old = electricBill(kwh, vat, ELECTRIC_TIERS_2025).total;
  return { now, old, diff: now - old, pct: old ? (now - old) / old : 0 };
}

// Inverse of electricBill (monotonic), by bisection.
export function kwhFromBill(total, vat = currentVat(), tiers = ELECTRIC_TIERS) {
  let lo = 0, hi = 100000;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (electricBill(mid, vat, tiers).total < total) lo = mid; else hi = mid;
  }
  return lo;
}
