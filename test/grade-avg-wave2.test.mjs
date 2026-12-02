import test from 'node:test';
import assert from 'node:assert/strict';
import {
  semesterAvg, yearAvg, classify, minFinalFor, LEVEL_EXAMPLES,
  requiredFinal, requiredSem2, awardTitle, promotion, retestSubjects, classifyAfterRetest,
  encodeSubjects, decodeSubjects, encodeScores, decodeScores, MAX_SUBJECTS, MAX_ABSENCES, AWARD_NINE_MIN,
} from '../src/lib/grade-avg.js';

test('TT 22/2021 Điều 9 k1 + Điều 5 k3: điểm cuối kỳ tối thiểu với điểm thật của học sinh', () => {
  // TX 8, 7, 6; giữa kỳ 6,5: (21 + 13 + 3×ck)/8 ≥ 6,95 → ck ≥ 7,2.
  assert.deepEqual(requiredFinal([8, 7, 6], 6.5, 7), { ck: 7.2, avg: 7, max: 8 });
  assert.equal(semesterAvg([8, 7, 6], 6.5, 7.1).avg, 6.9);
  // TX 8, 7, 9; giữa kỳ 7,5 → cần 8,2 để được 8,0 (ví dụ trong FAQ của công cụ).
  assert.equal(requiredFinal([8, 7, 9], 7.5, 8).ck, 8.2);
  // Không thể đạt: trả về max để công cụ báo ĐTB cao nhất.
  assert.deepEqual(requiredFinal([6, 6], 6, 9), { ck: null, avg: null, max: 7.7 });
  // Đã đạt kể cả 0 điểm.
  assert.equal(requiredFinal([10, 10, 10, 10], 10, 5).ck, 0);
  // Đầu vào sai.
  assert.equal(requiredFinal([], 7, 8), null);
  assert.equal(requiredFinal([7, NaN], 7, 8), null);
  assert.equal(requiredFinal([7], 11, 8), null);
  assert.equal(requiredFinal([7], 7, 0), null);
  assert.equal(requiredFinal([7], 7, 10.5), null);
});

test('requiredFinal khớp minFinalFor của trang "Cần bao nhiêu điểm cuối kỳ" (preset 3 cột TX = 7, giữa kỳ 7)', () => {
  for (const n of [2, 3, 4]) for (const t of [6, 7, 8]) for (const X of [5, 6.5, 8, 9]) {
    const a = minFinalFor(n, t, X), b = requiredFinal(Array(n).fill(t), t, X);
    assert.equal(a ? a.ck : null, b.ck, `n=${n} t=${t} X=${X}`);
  }
});

test('TT 22/2021 Điều 9 k1: ĐTB học kỳ II tối thiểu để cả năm đạt mục tiêu', () => {
  // HKI 6,0: (6 + 2×6,7)/3 = 6,47 → 6,5; với 6,6 chỉ được 6,4.
  assert.deepEqual(requiredSem2(6, 6.5), { hk2: 6.7, avg: 6.5, max: 8.7 });
  assert.equal(yearAvg(6, 6.6).avg, 6.4);
  assert.equal(requiredSem2(2, 9).hk2, null);
  assert.equal(requiredSem2(9, 3).hk2, 0);
  assert.equal(requiredSem2(NaN, 8), null);
  assert.equal(requiredSem2(7, 0), null);
});

test('TT 22/2021 Điều 15 k1: Học sinh Xuất sắc cần rèn luyện Tốt, học tập Tốt và ít nhất 6 môn ≥ 9,0; Học sinh Giỏi cần rèn luyện Tốt + học tập Tốt', () => {
  assert.equal(AWARD_NINE_MIN, 6);
  assert.equal(awardTitle(3, 3, [9, 9, 9, 9, 9, 9, 8]).title, 'xuatsac');
  const g = awardTitle(3, 3, [9, 9, 9, 9, 9, 8.9, 8]);
  assert.deepEqual([g.title, g.nine, g.needNine], ['gioi', 5, 1]);
  // Học tập Tốt nhưng rèn luyện Khá: không có danh hiệu.
  const a = awardTitle(3, 2, [9, 9, 9, 9, 9, 9]);
  assert.deepEqual([a.title, a.needConduct, a.needStudy], [null, true, false]);
  // Rèn luyện Tốt nhưng học tập Khá.
  const b = awardTitle(2, 3, [9, 9, 9, 9, 9, 9]);
  assert.deepEqual([b.title, b.needConduct, b.needStudy], [null, false, true]);
  assert.equal(awardTitle(4, 3, []), null);
  // Bộ điểm ví dụ mức Tốt của trang (1 môn 9,0) + rèn luyện Tốt → Học sinh Giỏi.
  assert.equal(awardTitle(classify(LEVEL_EXAMPLES[3]).level, 3, LEVEL_EXAMPLES[3]).title, 'gioi');
});

test('TT 22/2021 Điều 12 k1: lên lớp khi rèn luyện ≥ Đạt, học tập ≥ Đạt và nghỉ không quá 45 buổi', () => {
  assert.equal(MAX_ABSENCES, 45);
  assert.equal(promotion({ study: 1, conduct: 1, absences: 45 }).promoted, true);
  const over = promotion({ study: 3, conduct: 3, absences: 46 });
  assert.deepEqual([over.promoted, over.overAbsent], [false, true]);
  assert.equal(promotion({ study: 1, conduct: 1 }).promoted, true);
  assert.equal(promotion({ study: 5, conduct: 1 }), null);
});

test('TT 22/2021 Điều 13 k1 và Điều 14 (TT 89/2026 Điều 19, hiệu lực 01/12/2026): rèn luyện hè, diện kiểm tra lại', () => {
  // Học tập Chưa đạt, rèn luyện Khá → được đánh giá lại các môn (k1).
  const a = promotion({ study: 0, conduct: 2, absences: 3 });
  assert.deepEqual([a.promoted, a.retest, a.retestAfterSummer, a.summerConduct], [false, true, false, false]);
  // Cả hai Chưa đạt → rèn luyện hè trước, đạt rồi mới thuộc diện đánh giá lại (k2).
  const b = promotion({ study: 0, conduct: 0 });
  assert.deepEqual([b.promoted, b.retest, b.retestAfterSummer, b.summerConduct], [false, false, true, true]);
  // Học tập Đạt, rèn luyện Chưa đạt → chỉ rèn luyện hè.
  const c = promotion({ study: 1, conduct: 0 });
  assert.deepEqual([c.promoted, c.retest, c.retestAfterSummer, c.summerConduct], [false, false, false, true]);
  // Môn thuộc diện đánh giá lại: ĐTBmcn dưới 5,0 (5,0 thì không).
  assert.deepEqual(retestSubjects([4.9, 5, 3, 8]), [0, 2]);
  // k3: kết quả đánh giá lại thay kết quả cả năm của môn đó → xếp lại mức học tập.
  const scores = [4.9, 5, 3, 8, 7, 6, 5];
  assert.equal(classify(scores).level, 0);
  assert.equal(classifyAfterRetest(scores, 5, 0).level, 1);
  assert.equal(classifyAfterRetest(scores, 3, 0).level, 0); // đánh giá lại vẫn dưới 3,5 → vẫn Chưa đạt
  assert.equal(classifyAfterRetest(scores, 11, 0), null);
});

test('Lưu/chia sẻ: danh sách môn và cột điểm thường xuyên mã hóa – giải mã không mất dữ liệu, không vượt giới hạn', () => {
  const list = [{ name: 'Toán', score: '7,5' }, { name: 'Ngữ văn: nâng cao; A', score: '8' }, { name: '', score: 'abc' }];
  const enc = encodeSubjects(list);
  assert.equal(enc, 'Toán:7.5;Ngữ văn nâng cao A:8;:');
  assert.deepEqual(decodeSubjects(enc), [{ name: 'Toán', score: '7.5' }, { name: 'Ngữ văn nâng cao A', score: '8' }, { name: '', score: '' }]);
  assert.deepEqual(decodeSubjects(''), []);
  assert.equal(decodeSubjects(Array(40).fill('a:1').join(';')).length, MAX_SUBJECTS);
  assert.equal(decodeSubjects(`${'x'.repeat(200)}:9`)[0].name.length, 60);
  assert.equal(decodeSubjects('<img src=x onerror=1>:<b>')[0].score, ''); // điểm chỉ nhận số
  assert.equal(encodeScores(['8', '7,5', '', '9']), '8;7.5;;9');
  assert.deepEqual(decodeScores('8;7.5;;9'), ['8', '7.5', '', '9']);
  assert.deepEqual(decodeScores(''), []);
  assert.equal(decodeScores(Array(20).fill('7').join(';')).length, 8);
});
