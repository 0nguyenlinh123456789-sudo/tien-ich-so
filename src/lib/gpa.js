// GPA hệ 4 từ điểm hệ 10 theo tín chỉ + xếp loại + kế hoạch GPA tích lũy.
//
// Hai quy chế đào tạo trình độ đại học đang cùng được áp dụng (văn bản đã đọc 02/12/2026):
// - 'tt08' – Thông tư 08/2021/TT-BGDĐT (Công báo 569+570, 04/5/2021; hiệu lực 03/5/2021): các khóa tuyển sinh trước năm 2026.
//     Điều 9 k3: điểm học phần làm tròn 1 chữ số thập phân; A 8,5–10,0; B 7,0–8,4; C 5,5–6,9; D 4,0–5,4; F dưới 4,0;
//                P (từ 5,0), I, X, R không tính vào điểm trung bình.
//     Điều 10 k2: A = 4, B = 3, C = 2, D = 1, F = 0; k3: học phần ngoài chương trình không tính.
//     Điều 10 k5 (thang 4): 3,6–4,0 Xuất sắc; 3,2–cận 3,6 Giỏi; 2,5–cận 3,2 Khá; 2,0–cận 2,5 Trung bình; 1,0–cận 2,0 Yếu;
//                dưới 1,0 Kém. Không có quy tắc làm tròn điểm trung bình → xếp theo giá trị chưa làm tròn.
//     Điều 14 k1 b: tốt nghiệp khi điểm trung bình tích lũy từ trung bình trở lên; k3: hạng Xuất sắc, Giỏi bị giảm một mức
//                nếu khối lượng học phần phải học lại vượt 5% tổng số tín chỉ của chương trình hoặc bị kỷ luật từ cảnh cáo.
// - 'tt56' – Thông tư 56/2026/TT-BGDĐT (ký 07/7/2026, hiệu lực 07/7/2026, thay TT 08/2021; Điều 27 Quy chế: áp dụng cho
//     khóa tuyển sinh năm 2026, từ năm học 2026–2027; khóa đang học theo quy chế lúc thông báo tuyển sinh).
//     Điều 12 k4: điểm học phần làm tròn đến phần trăm; A 8,50–10,0; B 7,00–8,49; C 5,50–6,99; D 4,0–5,49; F dưới 4,00.
//     Điều 13 k2, k3: quy đổi A–F như trên. Điều 13 k5: xếp loại theo điểm trung bình ĐƯỢC LÀM TRÒN ĐẾN HÀNG PHẦN TRĂM:
//                3,60–4,0 Xuất sắc; 3,20–3,59 Giỏi; 2,50–3,19 Khá; 2,00–2,49 Trung bình; 1,00–1,99 Yếu; dưới 1,00 Kém.
//     Điều 17 k1 a: tốt nghiệp khi xếp loại học lực từ trung bình trở lên; k3: hạng Xuất sắc, Giỏi bị giảm một mức nếu
//                khối lượng học phần phải học lại quá 10% khối lượng học tập chuẩn của chương trình, bị kỷ luật từ cảnh cáo,
//                hoặc vi phạm quy định về liêm chính học thuật.
// Cả hai quy chế cho phép trường dùng nhiều mức điểm chữ hơn (TT 08 Điều 9 k5 d; TT 56 Điều 12 k6 đ) – thang B+, C+, D+
// (3,5; 2,5; 1,5) là thang phổ biến ở các trường, không nằm trong thông tư; việc học lại/cải thiện điểm do trường quy định.

export const BASE = [[8.5, 'A', 4], [7.0, 'B', 3], [5.5, 'C', 2], [4.0, 'D', 1], [0, 'F', 0]];
export const PLUS = [[8.5, 'A', 4], [8.0, 'B+', 3.5], [7.0, 'B', 3], [6.5, 'C+', 2.5], [5.5, 'C', 2], [5.0, 'D+', 1.5], [4.0, 'D', 1], [0, 'F', 0]];
export const RANKS = {
  vi: [[3.6, 'Xuất sắc'], [3.2, 'Giỏi'], [2.5, 'Khá'], [2.0, 'Trung bình'], [1.0, 'Yếu'], [0, 'Kém']],
  en: [[3.6, 'Excellent'], [3.2, 'Very good'], [2.5, 'Good'], [2.0, 'Average'], [1.0, 'Weak'], [0, 'Poor']],
};
// Thang điểm 10 (trường đào tạo theo niên chế): TT 08 Điều 10 k5 b; TT 56 Điều 13 k5 b – chỉ dùng cho bảng tra cứu.
export const RANKS10 = [9, 8, 7, 5, 4, 0];

export const REGS = {
  tt08: { scoreDigits: 1, roundGpa: false, retakePct: 5 },
  tt56: { scoreDigits: 2, roundGpa: true, retakePct: 10 },
};
const regOf = (reg) => REGS[reg] || REGS.tt08;

const EPS = 1e-9; // tín chỉ lẻ có thể làm 3,2 tính ra 3,1999…
const roundTo = (x, d) => { const p = 10 ** d; return Math.round(x * p + 1e-7) / p; };
/** Đọc số người dùng gõ: chấp nhận dấu phẩy thập phân ("7,5"). Chuỗi rỗng/không hợp lệ → NaN. */
export function parseDec(v) {
  if (typeof v === 'number') return v;
  const t = String(v ?? '').trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

/**
 * courses: [{ credits, score, flag? }] (điểm hệ 10). Bỏ qua dòng thiếu/không hợp lệ (letter = null).
 * flag: '' tính bình thường; 'r' lần học lại (tính, cộng vào retake); 'o' điểm cũ đã học lại và 'x' không tính GPA
 * (P/R/I/X, học phần ngoài chương trình…) → không cộng vào điểm trung bình (excluded = true).
 * Điểm học phần được làm tròn theo quy chế (1 chữ số – TT 08 Điều 9 k3; 2 chữ số – TT 56 Điều 12 k4) trước khi đổi điểm chữ.
 */
export function computeGpa(courses, plus = true, reg = 'tt08') {
  const scale = plus ? PLUS : BASE;
  const digits = regOf(reg).scoreDigits;
  let cr = 0, s4 = 0, s10 = 0, excluded = 0, retake = 0;
  const letters = [];
  for (const c of courses || []) {
    const credits = parseDec(c?.credits), raw = parseDec(c?.score);
    if (!(credits > 0) || !(raw >= 0 && raw <= 10)) { letters.push(null); continue; }
    const s = roundTo(raw, digits);
    const g = scale.find(([min]) => s >= min);
    const skip = c?.flag === 'x' || c?.flag === 'o';
    if (skip) excluded += credits;
    else { cr += credits; s4 += g[2] * credits; s10 += s * credits; if (c?.flag === 'r') retake += credits; }
    letters.push({ letter: g[1], point: g[2], score: s, ...(skip ? { excluded: true } : {}) });
  }
  return cr
    ? { credits: cr, g4: s4 / cr, g10: s10 / cr, points: s4, excluded, retake, letters }
    : { credits: 0, g4: null, g10: null, points: 0, excluded, retake, letters };
}

/**
 * Xếp loại học lực và chuỗi hiển thị không mâu thuẫn với xếp loại.
 * - tt08: xếp theo giá trị chưa làm tròn; nếu số 2 chữ số sẽ "chạm" mốc mà giá trị thật chưa tới thì hiện 3 chữ số (cắt) và
 *   near = mốc đó để gợi ý kiểm tra quy chế làm tròn của trường.
 * - tt56: làm tròn đến hàng phần trăm rồi mới xếp (Điều 13 k5) → near luôn null.
 * @returns {{ rank: string, text: string, shown: string, near: number | null }}
 */
const gpaValue = (g4, reg) => { const raw = Number(g4) || 0; return regOf(reg).roundGpa ? roundTo(raw, 2) : raw; };
/** Vị trí trong RANKS (0 = Xuất sắc … 5 = Kém). */
export const rankIndex = (g4, reg = 'tt08') => RANKS.vi.findIndex(([m]) => gpaValue(g4, reg) + EPS >= m);

export function classifyGpa(g4, lang = 'vi', reg = 'tt08') {
  const ranks = RANKS[lang === 'en' ? 'en' : 'vi'];
  const x = gpaValue(g4, reg);
  const i = rankIndex(g4, reg);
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

/**
 * Hạng tốt nghiệp dự kiến từ điểm trung bình tích lũy (TT 08 Điều 14 k1 b, k3; TT 56 Điều 17 k1 a, k3).
 * downgrade = thuộc trường hợp bị giảm một mức; chỉ áp dụng cho loại Xuất sắc và Giỏi.
 * eligible = điểm trung bình tích lũy từ loại Trung bình trở lên (một trong các điều kiện xét tốt nghiệp).
 */
export function degreeClass(g4, lang = 'vi', reg = 'tt08', downgrade = false) {
  const ranks = RANKS[lang === 'en' ? 'en' : 'vi'];
  const i = rankIndex(g4, reg);
  const lowered = !!downgrade && i <= 1;
  const index = lowered ? i + 1 : i;
  return { rank: ranks[index][1], index, base: ranks[i][1], lowered, eligible: i <= 3 };
}

/** Gộp GPA tích lũy đã có (prevGpa trên prevCr tín chỉ) với các môn vừa nhập (res = kết quả computeGpa). */
export function mergeGpa(prevGpa, prevCr, res) {
  const G = parseDec(prevGpa), C = parseDec(prevCr);
  const addCr = res?.credits || 0, addPts = res?.points || 0;
  const hasPrev = C > 0 && G >= 0 && G <= 4;
  const credits = (hasPrev ? C : 0) + addCr;
  if (!credits) return null;
  return { g4: ((hasPrev ? G * C : 0) + addPts) / credits, credits, hasPrev };
}

/**
 * Điểm trung bình (hệ 4) cần đạt ở `remaining` tín chỉ còn lại để GPA tích lũy cuối khóa ≥ target:
 * need = (target × (credits + remaining) − gpa × credits) / remaining. max = GPA cao nhất còn đạt được (toàn điểm A).
 */
export function planGpa({ gpa, credits, remaining, target } = {}) {
  const C = Number(credits) || 0, R = Number(remaining), T = Number(target);
  const G = C > 0 ? Number(gpa) : 0;
  if (C < 0 || !(R > 0) || !(T > 0 && T <= 4) || !(G >= 0 && G <= 4)) return null;
  const need = (T * (C + R) - G * C) / R;
  return { need, max: (G * C + 4 * R) / (C + R), min: (G * C) / (C + R), reachable: need <= 4 + EPS, secured: need <= EPS };
}

/**
 * Diễn giải `need` thành tỷ lệ tín chỉ giữa hai mức điểm chữ liền kề: share = phần tín chỉ cần đạt mức `hi`, còn lại mức `lo`.
 * null khi need > 4 hoặc ≤ 0.
 */
export function letterMix(need, plus = true) {
  const n = Number(need);
  if (!(n > EPS) || n > 4 + EPS) return null;
  const pts = (plus ? PLUS : BASE).map(([, letter, point]) => ({ letter, point })).sort((a, b) => a.point - b.point);
  const x = Math.min(4, n);
  const j = pts.findIndex((p) => p.point >= x - EPS);
  const hi = pts[j], lo = pts[Math.max(0, j - 1)];
  const share = hi.point === lo.point ? 1 : Math.min(1, Math.max(0, (x - lo.point) / (hi.point - lo.point)));
  return { hi, lo, share };
}

// Lưu/chia sẻ danh sách môn trong một chuỗi: "tên~tín chỉ~điểm~cờ|…". Tên bỏ '~' '|' và cắt 60 ký tự; tối đa 80 môn.
export const MAX_COURSES = 80;
const cName = (s) => String(s ?? '').replace(/[~|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
const cNum = (s) => { const t = String(s ?? '').trim().replace(',', '.'); return /^[\d.]{1,5}$/.test(t) ? t : ''; };
const cFlag = (s) => (['r', 'o', 'x'].includes(s) ? s : '');
export function encodeCourses(list = [], withNames = true) {
  return (Array.isArray(list) ? list : []).slice(0, MAX_COURSES)
    .map((c) => [withNames ? cName(c?.name) : '', cNum(c?.credits), cNum(c?.score), cFlag(c?.flag)].join('~').replace(/~+$/, ''))
    .join('|');
}
export function decodeCourses(str) {
  const t = String(str ?? '');
  if (!t.trim()) return [];
  return t.split('|').slice(0, MAX_COURSES).map((row) => {
    const [name, credits, score, flag] = row.split('~');
    return { name: cName(name), credits: cNum(credits), score: cNum(score), flag: cFlag(flag) };
  });
}

/** Số thập phân cố định `digits` chữ số theo ngôn ngữ (tiếng Việt: dấu phẩy). */
export function fmtDecimal(x, lang = 'vi', digits = 2) {
  const s = (Number(x) || 0).toFixed(digits);
  return lang === 'en' ? s : s.replace('.', ',');
}
