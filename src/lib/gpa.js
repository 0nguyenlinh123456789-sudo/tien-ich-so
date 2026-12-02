// GPA hệ 4 từ điểm hệ 10 theo tín chỉ + xếp loại.
// Mốc xếp loại (hệ 4) theo Điều 10 Thông tư 08/2021/TT-BGDĐT: Xuất sắc từ 3,6; Giỏi từ 3,2; Khá từ 2,5; Trung bình từ 2,0.
// Không thấy quy tắc làm tròn GPA trong Điều 10 (bản tiếng Anh trên luatvietnam), nên xếp loại theo giá trị chưa làm
// tròn; có trường làm tròn trong quy chế riêng. Khi số hiển thị 2 chữ số sẽ "chạm" mốc mà giá trị thật chưa tới,
// hiển thị 3 chữ số (cắt, không làm tròn) + gợi ý kiểm tra quy chế trường.

// Mốc điểm chữ: A ≥ 8,5; B ≥ 7,0; C ≥ 5,5; D ≥ 4,0 (thêm B+, C+, D+ ở nhiều trường).
export const BASE = [[8.5, 'A', 4], [7.0, 'B', 3], [5.5, 'C', 2], [4.0, 'D', 1], [0, 'F', 0]];
export const PLUS = [[8.5, 'A', 4], [8.0, 'B+', 3.5], [7.0, 'B', 3], [6.5, 'C+', 2.5], [5.5, 'C', 2], [5.0, 'D+', 1.5], [4.0, 'D', 1], [0, 'F', 0]];
export const RANKS = { vi: [[3.6, 'Xuất sắc'], [3.2, 'Giỏi'], [2.5, 'Khá'], [2.0, 'Trung bình'], [0, 'Yếu']], en: [[3.6, 'Excellent'], [3.2, 'Very good'], [2.5, 'Good'], [2.0, 'Average'], [0, 'Weak']] };

const EPS = 1e-9; // tín chỉ lẻ có thể làm 3,2 tính ra 3,1999…

/** courses: [{ credits, score }] (điểm hệ 10). Bỏ qua dòng thiếu/không hợp lệ (letter = ''). */
export function computeGpa(courses, plus = true) {
  const scale = plus ? PLUS : BASE;
  let cr = 0, s4 = 0, s10 = 0;
  const letters = [];
  for (const c of courses || []) {
    const credits = Number(c?.credits), raw = c?.score, s = Number(raw);
    if (!(credits > 0) || raw === '' || raw == null || !(s >= 0 && s <= 10)) { letters.push(null); continue; }
    const g = scale.find(([min]) => s >= min);
    cr += credits; s4 += g[2] * credits; s10 += s * credits;
    letters.push({ letter: g[1], point: g[2] });
  }
  return cr ? { credits: cr, g4: s4 / cr, g10: s10 / cr, letters } : { credits: 0, g4: null, g10: null, letters };
}

/**
 * Xếp loại theo giá trị chưa làm tròn và chuỗi hiển thị không mâu thuẫn với xếp loại.
 * @returns {{ rank: string, text: string, shown: string, near: number | null }} near = mốc kế tiếp mà số 2 chữ số sẽ làm tròn chạm tới
 */
export function classifyGpa(g4, lang = 'vi') {
  const ranks = RANKS[lang === 'en' ? 'en' : 'vi'];
  const x = Number(g4) || 0;
  const i = ranks.findIndex(([m]) => x + EPS >= m);
  const rank = ranks[i][1];
  const next = i > 0 ? ranks[i - 1][0] : null; // mốc cao hơn liền kề
  let text = x.toFixed(2), near = null;
  if (next !== null && Number(text) >= next) {
    near = next;
    // Cắt (không làm tròn) để không vượt mốc; +1e-7 để 2,495 không thành 2,494 do sai số dấu phẩy động.
    text = (Math.floor(x * 1000 + 1e-7) / 1000).toFixed(3);
  }
  // shown: chuỗi hiển thị theo ngôn ngữ (tiếng Việt dùng dấu phẩy thập phân: "3,196", không phải "3.196").
  return { rank, text, shown: lang === 'en' ? text : text.replace('.', ','), near };
}

/** Số thập phân cố định `digits` chữ số theo ngôn ngữ (tiếng Việt: dấu phẩy). */
export function fmtDecimal(x, lang = 'vi', digits = 2) {
  const s = (Number(x) || 0).toFixed(digits);
  return lang === 'en' ? s : s.replace('.', ',');
}
