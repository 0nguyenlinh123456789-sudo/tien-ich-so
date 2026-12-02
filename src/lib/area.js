// Hình học phẳng cho công cụ Tính diện tích (hàm thuần, có test).

/** Heron: diện tích tam giác từ 3 cạnh; NaN nếu 3 cạnh không tạo được tam giác (kể cả tam giác suy biến). */
export function heron(a, b, c) {
  const [x, y, z] = [a, b, c].map(Number);
  if (!(x > 0 && y > 0 && z > 0)) return NaN;
  const p = (x + y + z) / 2;
  const s = p * (p - x) * (p - y) * (p - z);
  return s > 0 ? Math.sqrt(s) : NaN;
}

/**
 * Mảnh đất tứ giác ABCD bất kỳ, đo 4 cạnh theo thứ tự đi quanh thửa (AB, BC, CD, DA) và đường chéo AC.
 * Đường chéo chia thửa thành hai tam giác ABC (AB, BC, AC) và ACD (CD, DA, AC); diện tích = tổng hai tam giác (Heron).
 * Đúng khi đường chéo AC nằm trong thửa đất (tứ giác lồi, hoặc lõm tại B hay D thì đo đường chéo còn lại).
 * Trả về { ok, area, perimeter, t1, t2, points } – points là tọa độ A, B, C, D để vẽ hình (A ở gốc, C trên trục x);
 * ok = false và bad = 1 | 2 cho biết tam giác nào không dựng được.
 */
export function quadFromDiagonal(ab, bc, cd, da, ac) {
  const t1 = heron(ab, bc, ac), t2 = heron(cd, da, ac);
  if (!Number.isFinite(t1) || !Number.isFinite(t2)) return { ok: false, bad: !Number.isFinite(t1) ? 1 : 2, area: NaN, perimeter: NaN, t1, t2, points: [] };
  const [a, b, c, d, e] = [ab, bc, cd, da, ac].map(Number);
  // B phía trên AC, D phía dưới AC; chiều cao mỗi tam giác = 2S / AC.
  const bx = (a * a + e * e - b * b) / (2 * e), by = (2 * t1) / e;
  const dx = (d * d + e * e - c * c) / (2 * e), dy = -(2 * t2) / e;
  return { ok: true, area: t1 + t2, perimeter: a + b + c + d, t1, t2, points: [[0, 0], [bx, by], [e, 0], [dx, dy]] };
}
