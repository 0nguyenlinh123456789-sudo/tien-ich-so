// Điểm trung bình môn THCS/THPT theo Thông tư 22/2021/TT-BGDĐT (cập nhật 31/10/2026).
// TT 89/2026/TT-BGDĐT (hiệu lực 01/12/2026) không sửa Điều 5, Điều 9.
// - Điều 5 k3 điểm b: điểm đánh giá và ĐTB môn là số nguyên hoặc số thập phân 1 chữ số, làm tròn đến 1 chữ số.
// - Điều 6 k2 điểm b: số ĐĐGtx: môn 35 tiết/năm: 2; trên 35 đến 70 tiết: 3; trên 70 tiết: 4.
// - Điều 9 k1 điểm b: ĐTBmhk = (TĐĐGtx + 2×ĐĐGgk + 3×ĐĐGck) / (số ĐĐGtx + 5).
//   ĐTBmcn = (ĐTBmhkI + 2×ĐTBmhkII) / 3.
// - Điều 9 k2: mức Tốt / Khá / Đạt / Chưa đạt; Điều 9 k3: điều chỉnh khi bị hạ ≥ 2 bậc chỉ vì 1 môn.
// Tiểu học không tính điểm trung bình (TT 27/2020/TT-BGDĐT).

export const LEVELS = [
  { vi: 'Chưa đạt', en: 'Not achieved' },
  { vi: 'Đạt', en: 'Achieved' },
  { vi: 'Khá', en: 'Good' },
  { vi: 'Tốt', en: 'Excellent' },
];

export const SUBJECTS = {
  thpt: [
    { vi: 'Toán', en: 'Mathematics' }, { vi: 'Ngữ văn', en: 'Literature' }, { vi: 'Ngoại ngữ 1', en: 'Foreign language' },
    { vi: 'Lịch sử', en: 'History' }, { vi: 'Giáo dục quốc phòng và an ninh', en: 'Defence & security education' },
    // Môn lựa chọn: tên mặc định, người dùng sửa được theo tổ hợp của trường.
    { vi: 'Vật lí', en: 'Physics' }, { vi: 'Hóa học', en: 'Chemistry' },
    { vi: 'Sinh học', en: 'Biology' }, { vi: 'Tin học', en: 'Informatics' },
  ],
  thcs: [
    { vi: 'Toán', en: 'Mathematics' }, { vi: 'Ngữ văn', en: 'Literature' }, { vi: 'Ngoại ngữ 1', en: 'Foreign language' },
    { vi: 'Giáo dục công dân', en: 'Civic education' }, { vi: 'Lịch sử và Địa lí', en: 'History & Geography' },
    { vi: 'Khoa học tự nhiên', en: 'Natural science' }, { vi: 'Công nghệ', en: 'Technology' }, { vi: 'Tin học', en: 'Informatics' },
  ],
};

export const MAX_SUBJECTS = 14;

// Gợi ý số ĐĐGtx theo số tiết/năm (Điều 6 k2 điểm b).
export const suggestTx = (periods) => (periods <= 35 ? 2 : periods <= 70 ? 3 : 4);

// Làm tròn 1 chữ số thập phân, nửa lên, tránh lỗi số thực (6.45 → 6.5).
export function round1(x) {
  if (!Number.isFinite(x)) return NaN;
  return Math.round((x + Number.EPSILON * Math.max(1, Math.abs(x))) * 10) / 10;
}

// Đọc điểm: chấp nhận "7,5" hoặc "7.5"; hợp lệ 0–10, tối đa 1 chữ số thập phân.
export function parseScore(s) {
  const t = String(s ?? '').trim().replace(',', '.');
  if (!/^\d{1,2}(\.\d)?$/.test(t)) return NaN;
  const v = Number(t);
  return v >= 0 && v <= 10 ? v : NaN;
}

const ok = (v) => Number.isFinite(v) && v >= 0 && v <= 10;
const tenths = (v) => Math.round(v * 10);

// Tính trên số nguyên (đơn vị 0,1) rồi chia; trường hợp đúng ,x5 biểu diễn chính xác nên Math.round an toàn.
export function semesterAvg(tx = [], gk, ck) {
  const list = (Array.isArray(tx) ? tx : []).filter(ok).slice(0, 8);
  if (!list.length || !ok(gk) || !ok(ck)) return null;
  const sum = list.reduce((a, v) => a + tenths(v), 0) + 2 * tenths(gk) + 3 * tenths(ck);
  const den = list.length + 5;
  return { avg: Math.round(sum / den) / 10, raw: sum / den / 10, sum: sum / 10, den, n: list.length };
}

export function yearAvg(hk1, hk2) {
  if (!ok(hk1) || !ok(hk2)) return null;
  const sum = tenths(round1(hk1)) + 2 * tenths(round1(hk2));
  return { avg: Math.round(sum / 3) / 10, raw: sum / 30 };
}

// Mức theo Điều 9 k2 (không điều chỉnh). failed = số môn đánh giá bằng nhận xét "Chưa đạt".
function baseLevel(scores, failed) {
  const cnt = (t) => scores.filter((v) => v >= t).length;
  if (failed === 0 && scores.every((v) => v >= 6.5) && cnt(8) >= 6) return 3;
  if (failed === 0 && scores.every((v) => v >= 5) && cnt(6.5) >= 6) return 2;
  if (failed <= 1 && cnt(5) >= 6 && scores.every((v) => v >= 3.5)) return 1;
  return 0;
}

export function classify(scores = [], failed = 0) {
  const s = (Array.isArray(scores) ? scores : []).filter(ok);
  const f = Number.isFinite(failed) && failed > 0 ? Math.min(Math.floor(failed), 20) : 0;
  if (s.length < 6) return { level: null, tooFew: true, count: s.length };
  const base = baseLevel(s, f);
  // Điều 9 k3: thử "gỡ" đúng 1 môn (môn tính điểm lên 10, hoặc bớt 1 môn Chưa đạt).
  let best = -1, culprit = null;
  s.forEach((_, i) => {
    const l = baseLevel(s.map((v, j) => (j === i ? 10 : v)), f);
    if (l > best) { best = l; culprit = { type: 'score', index: i }; }
  });
  if (f > 0) {
    const l = baseLevel(s, f - 1);
    if (l > best) { best = l; culprit = { type: 'comment' }; }
  }
  const adjusted = best - base >= 2;
  return { level: adjusted ? base + 1 : base, base, adjusted, culprit: adjusted ? culprit : null, count: s.length, failed: f };
}

// Điểm cuối kỳ nhỏ nhất (bước 0,1) để ĐTB học kỳ đã làm tròn (Điều 5 k3, Điều 9 k1) đạt ít nhất `target`,
// khi có n cột thường xuyên và điểm giữa kỳ cùng bằng t. null nếu kể cả 10 điểm cũng không đủ hoặc đầu vào sai.
// Dùng chung cho trang "Cần bao nhiêu điểm cuối kỳ để được X" (seo-content.js) và công cụ nhúng trên trang đó.
export function minFinalFor(n, t, target) {
  const X = Number(target);
  const cols = Math.trunc(Number(n));
  if (!(X > 0 && X <= 10) || !(cols >= 1 && cols <= 8) || !ok(t)) return null;
  for (let k = 0; k <= 100; k++) {
    const ck = round1(k / 10);
    const r = semesterAvg(Array(cols).fill(t), t, ck);
    if (r && r.avg >= X) return { ck, avg: r.avg };
  }
  return null;
}

// Ví dụ 9 môn tính điểm vừa đủ mức Tốt (3) / Khá (2) / Đạt (1) theo Điều 9 k2 – trang "Học lực X cần điều kiện gì"
// và công cụ nhúng trên trang đó cùng dùng bộ điểm này.
export const LEVEL_EXAMPLES = {
  3: [8.5, 8.0, 8.2, 9.0, 8.1, 8.0, 7.0, 6.8, 7.5],
  2: [7.0, 6.5, 6.8, 7.2, 6.6, 6.5, 5.5, 5.0, 6.0],
  1: [5.0, 5.5, 6.0, 5.2, 5.0, 5.1, 4.0, 3.5, 4.5],
};
