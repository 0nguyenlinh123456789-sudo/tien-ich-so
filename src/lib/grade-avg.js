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

// ───────────── Wave 2: "cần bao nhiêu điểm", danh hiệu, lên lớp, kiểm tra lại ─────────────
// Văn bản đã đọc (02/12/2026):
// - TT 22/2021/TT-BGDĐT (Công báo số 725+726, 26/8/2021; hiệu lực 05/9/2021; Điều 1: áp dụng cho cả THCS và THPT,
//   lộ trình Điều 21 đã phủ hết lớp 6–12 từ năm học 2024–2025): Điều 8, 9, 12, 13, 14, 15.
// - TT 89/2026/TT-BGDĐT (ký 16/10/2026, hiệu lực 01/12/2026 – Điều 24; bản ký trên moet.gov.vn): Điều 16 bổ sung k3 Điều 8,
//   Điều 18 bổ sung k4 Điều 13 (lớp 9, 12), Điều 19 thay toàn bộ Điều 14. KHÔNG sửa Điều 9, Điều 12, Điều 15.
// - TT 10/2025/TT-BGDĐT (hiệu lực 01/7/2025) chỉ chuyển thẩm quyền Điều 17 và sửa cụm từ ở k2 Điều 10, phụ lục.

const steps01 = (fn) => { for (let k = 0; k <= 100; k++) { const r = fn(k / 10); if (r) return r; } return null; };

// Điều 9 k1 b + Điều 5 k3: điểm cuối kỳ nhỏ nhất (bước 0,1) để ĐTBmhk đã làm tròn ≥ target, với đúng các cột
// thường xuyên và điểm giữa kỳ đang có. { ck: null } = kể cả 10 điểm cũng không đủ (max = ĐTB khi cuối kỳ 10).
export function requiredFinal(tx, gk, target) {
  const X = Number(target);
  const src = Array.isArray(tx) ? tx : [];
  const list = src.filter(ok);
  if (!(X > 0 && X <= 10) || !list.length || list.length !== src.length || list.length > 8 || !ok(gk)) return null;
  const max = semesterAvg(list, gk, 10).avg;
  const hit = steps01((ck) => { const r = semesterAvg(list, gk, ck); return r.avg >= X ? { ck, avg: r.avg, max } : null; });
  return hit || { ck: null, avg: null, max };
}

// Điều 9 k1 b: ĐTB học kỳ II nhỏ nhất (bước 0,1) để ĐTBmcn = (HKI + 2×HKII)/3 đã làm tròn ≥ target.
export function requiredSem2(hk1, target) {
  const X = Number(target);
  if (!(X > 0 && X <= 10) || !ok(hk1)) return null;
  const max = yearAvg(hk1, 10).avg;
  const hit = steps01((hk2) => { const r = yearAvg(hk1, hk2); return r.avg >= X ? { hk2, avg: r.avg, max } : null; });
  return hit || { hk2: null, avg: null, max };
}

// Mức rèn luyện (Điều 8 k2) dùng cùng chỉ số với LEVELS: 0 Chưa đạt, 1 Đạt, 2 Khá, 3 Tốt.
const lvl = (v) => (Number.isInteger(v) && v >= 0 && v <= 3 ? v : null);

// Điều 15 k1 a TT 22/2021 (TT 89/2026 không sửa) – khen thưởng CUỐI NĂM HỌC, áp dụng cho cả THCS và THPT:
// - "Học sinh Xuất sắc": rèn luyện cả năm Tốt, học tập cả năm Tốt và ít nhất 06 môn tính điểm có ĐTBmcn từ 9,0 trở lên.
// - "Học sinh Giỏi": rèn luyện cả năm Tốt và học tập cả năm Tốt.
// scores: ĐTBmcn các môn tính điểm. Trả về title: 'xuatsac' | 'gioi' | null; nine: số môn ≥ 9,0.
export const AWARD_NINE_MIN = 6;
export function awardTitle(study, conduct, scores = []) {
  const st = lvl(study), co = lvl(conduct);
  if (st === null || co === null) return null;
  const nine = (Array.isArray(scores) ? scores : []).filter(ok).filter((v) => v >= 9).length;
  const base = st === 3 && co === 3;
  const title = base ? (nine >= AWARD_NINE_MIN ? 'xuatsac' : 'gioi') : null;
  return { title, nine, needStudy: st < 3, needConduct: co < 3, needNine: Math.max(0, AWARD_NINE_MIN - nine) };
}

// Điều 12 k1 TT 22/2021 (TT 89/2026 không sửa): được lên lớp (hoặc công nhận hoàn thành chương trình THCS/THPT) khi
// a) rèn luyện cả năm từ Đạt; b) học tập cả năm từ Đạt; c) nghỉ không quá 45 buổi/năm (có phép và không phép).
// Điều 13 k1: rèn luyện cả năm Chưa đạt → rèn luyện trong kỳ nghỉ hè.
// Điều 14 (thay bởi Điều 19 TT 89/2026, hiệu lực 01/12/2026): k1 – rèn luyện từ Đạt (kể cả sau rèn luyện hè) và học tập
// Chưa đạt → được đánh giá lại các môn nhận xét Chưa đạt và các môn có ĐTBmcn dưới 5,0; k2 – rèn luyện Chưa đạt thì chỉ
// thuộc diện đánh giá lại sau khi rèn luyện hè được đánh giá từ Đạt; k3 – kết quả đánh giá lại thay kết quả cả năm của môn đó.
export const MAX_ABSENCES = 45;
export const RETEST_BELOW = 5;
export function promotion({ study, conduct, absences = 0 } = {}) {
  const st = lvl(study), co = lvl(conduct);
  if (st === null || co === null) return null;
  const abs = Number.isFinite(absences) && absences > 0 ? Math.floor(absences) : 0;
  const overAbsent = abs > MAX_ABSENCES;
  return {
    promoted: st >= 1 && co >= 1 && !overAbsent,
    overAbsent, absences: abs,
    summerConduct: co === 0, // Điều 13 k1
    retest: st === 0 && co >= 1, // Điều 14 k1
    retestAfterSummer: st === 0 && co === 0, // Điều 14 k2
  };
}

// Điều 14 k1: chỉ số các môn tính điểm thuộc diện đánh giá lại (ĐTBmcn dưới 5,0).
export const retestSubjects = (scores = []) => (Array.isArray(scores) ? scores : []).reduce((a, v, i) => (ok(v) && v < RETEST_BELOW ? a.concat(i) : a), []);

// Điều 14 k3 + Điều 12 k1 b: thay ĐTBmcn của các môn dưới 5,0 bằng điểm đánh giá lại `retestScore` rồi xếp lại mức học tập
// (Điều 9 k2, k3). failedAfter = số môn nhận xét còn Chưa đạt sau khi đánh giá lại.
export function classifyAfterRetest(scores = [], retestScore = RETEST_BELOW, failedAfter = 0) {
  const s = (Array.isArray(scores) ? scores : []).filter(ok);
  if (!ok(retestScore)) return null;
  return classify(s.map((v) => (v < RETEST_BELOW ? retestScore : v)), failedAfter);
}

// Lưu/chia sẻ danh sách môn (Học lực) trong một chuỗi: "Tên:điểm;Tên:điểm". Tên bỏ ':' ';' và cắt 60 ký tự;
// điểm giữ nguyên chuỗi người dùng gõ nếu chỉ gồm số và dấu , . (tối đa 4 ký tự), đổi phẩy thành chấm.
const cleanName = (s) => String(s ?? '').replace(/[:;\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
const cleanScore = (s) => { const t = String(s ?? '').trim().replace(',', '.'); return /^[\d.]{1,4}$/.test(t) ? t : ''; };
export function encodeSubjects(list = []) {
  return (Array.isArray(list) ? list : []).slice(0, MAX_SUBJECTS).map((x) => `${cleanName(x?.name)}:${cleanScore(x?.score)}`).join(';');
}
export function decodeSubjects(str) {
  const t = String(str ?? '');
  if (!t.trim()) return [];
  return t.split(';').slice(0, MAX_SUBJECTS).map((part) => {
    const i = part.lastIndexOf(':');
    return i < 0 ? { name: cleanName(part), score: '' } : { name: cleanName(part.slice(0, i)), score: cleanScore(part.slice(i + 1)) };
  });
}
// Cột điểm thường xuyên: "8;7.5;9" (tối đa 8 cột).
export const encodeScores = (list = []) => (Array.isArray(list) ? list : []).slice(0, 8).map(cleanScore).join(';');
export const decodeScores = (str) => { const t = String(str ?? ''); return t.trim() === '' ? [] : t.split(';').slice(0, 8).map(cleanScore); };
