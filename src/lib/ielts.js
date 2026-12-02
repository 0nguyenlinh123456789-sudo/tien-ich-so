// IELTS: overall band + ước tính band Listening/Reading từ số câu đúng (/40).
//
// Nguồn đã đọc ngày 02/12/2026 (chỉ dùng trang của các đối tác IELTS chính thức):
// - ielts.org/take-a-test/your-results/ielts-scoring-in-detail (IELTS Partners):
//     "The overall band score is the average of the four section band scores rounded to the nearest half band."
//     "If the average of the four sections ends in .25, the overall band score is rounded up to the next half band,
//      and if it ends in .75, the overall band score is rounded up to the next whole band."
//     Ví dụ của trang: 6.5/6.5/5.0/7.0 → 6.25 → 6.5; 4.0/3.5/4.0/4.0 → 3.875 → 4.0; 6.5/6.5/5.5/6.0 → 6.125 → 6.0.
//     Mốc trung bình: Listening 16 → 5, 23 → 6, 30 → 7, 35 → 8; Academic Reading 15 → 5, 23 → 6, 30 → 7, 35 → 8;
//     General Training Reading 15 → 4, 23 → 5, 30 → 6, 35 → 7. "The precise number of marks needed to achieve these
//     band scores will vary slightly from test version to test version."
// - IDP IELTS (đối tác IELTS): ielts.idp.com/vietnam/results/scores/listening (bảng Listening) và
//     ielts.idp.com/egypt/results/scores/reading (bảng Academic Reading, General Training Reading) – các bảng dưới đây.
//     Ghi chú của IDP: bảng nêu số câu đúng TRUNG BÌNH cần cho từng band; "Actual marks may vary slightly between tests".
// → Kết quả quy đổi chỉ là ƯỚC TÍNH; thang quy đổi thay đổi theo từng đề. Dưới mức thấp nhất của bảng: không công bố → null.

// [số câu đúng tối thiểu, band]
export const RAW_TABLES = {
  listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [11, 4]],
  academic: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]],
  general: [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3]],
};
export const RAW_MAX = 40;

/** Dòng bảng để hiển thị: [{ from, to, band }] theo thứ tự band giảm dần. */
export function rawRows(kind) {
  const t = RAW_TABLES[kind];
  if (!t) return [];
  return t.map(([from, band], i) => ({ from, to: i === 0 ? RAW_MAX : t[i - 1][0] - 1, band }));
}

/**
 * Số câu đúng → band ước tính. kind: 'listening' | 'academic' | 'general'.
 * @returns {{ band: number } | { band: null, min: number } | null} null = đầu vào sai; band null = dưới mức thấp nhất bảng công bố.
 */
export function rawToBand(kind, raw) {
  const t = RAW_TABLES[kind];
  const n = typeof raw === 'number' ? raw : /^\d{1,2}$/.test(String(raw ?? '').trim()) ? Number(String(raw).trim()) : NaN;
  if (!t || !Number.isInteger(n) || n < 0 || n > RAW_MAX) return null;
  const row = t.find(([min]) => n >= min);
  return row ? { band: row[1] } : { band: null, min: t[t.length - 1][0] };
}

/** Band hợp lệ của một kỹ năng: 0–9, bước 0,5. Chấp nhận "6,5". Không hợp lệ → NaN. */
export function parseBand(v) {
  const t = String(v ?? '').trim().replace(',', '.');
  if (!/^\d(\.\d)?$/.test(t)) return NaN;
  const x = Number(t);
  return x >= 0 && x <= 9 && Number.isInteger(x * 2) ? x : NaN;
}

/** Làm tròn overall theo ielts.org: đến nửa band gần nhất; ,25 lên ,5; ,75 lên band nguyên kế tiếp. */
export function roundOverall(avg) {
  if (!Number.isFinite(avg)) return NaN;
  const f = avg - Math.floor(avg);
  return Math.floor(avg) + (f >= 0.75 ? 1 : f >= 0.25 ? 0.5 : 0);
}

/** bands: 4 band hợp lệ (bội của 0,5). */
export function overallBand(bands) {
  const v = Array.isArray(bands) ? bands : [];
  if (v.length !== 4 || v.some((x) => !(x >= 0 && x <= 9 && Number.isInteger(x * 2)))) return null;
  const sum = v.reduce((a, b) => a + b, 0);
  return { sum, avg: sum / 4, overall: roundOverall(sum / 4) };
}

/**
 * Tổng band 4 kỹ năng cần tăng thêm (bội của 0,5) để overall đạt `target`: tổng cần ≥ 4 × (target − 0,25).
 * (overall 9,0 cần trung bình ≥ 8,75, tức tổng ≥ 35.) 0 = đã đạt; null = đầu vào sai.
 */
export function needForOverall(sum, target) {
  if (!(sum >= 0 && sum <= 36) || !(target > 0 && target <= 9) || !Number.isInteger(target * 2)) return null;
  return Math.max(0, Math.ceil((4 * (target - 0.25) - sum) * 2 - 1e-9) / 2);
}
