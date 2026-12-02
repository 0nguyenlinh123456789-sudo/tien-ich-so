import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeGpa, classifyGpa, degreeClass, mergeGpa, planGpa, letterMix, parseDec,
  encodeCourses, decodeCourses, RANKS, RANKS10, REGS, MAX_COURSES,
} from '../src/lib/gpa.js';

test('TT 08/2021 Điều 10 k5 và TT 56/2026 Điều 13 k5: 6 mức xếp loại thang 4, có Yếu (từ 1,0) và Kém (dưới 1,0)', () => {
  assert.deepEqual(RANKS.vi.map(([m, l]) => `${m}:${l}`), ['3.6:Xuất sắc', '3.2:Giỏi', '2.5:Khá', '2:Trung bình', '1:Yếu', '0:Kém']);
  assert.equal(RANKS.en.length, 6);
  assert.deepEqual(RANKS10, [9, 8, 7, 5, 4, 0]);
  assert.equal(classifyGpa(0.33, 'vi').rank, 'Kém');
  assert.equal(classifyGpa(0.99, 'vi').rank, 'Kém');
  assert.equal(classifyGpa(1, 'vi').rank, 'Yếu');
  assert.equal(classifyGpa(1.99, 'vi').rank, 'Yếu');
  assert.equal(classifyGpa(2, 'vi').rank, 'Trung bình');
  assert.equal(classifyGpa(0.5, 'en').rank, 'Poor');
});

test('TT 08/2021 Điều 9 k3: điểm học phần làm tròn 1 chữ số trước khi đổi điểm chữ (8,45 → 8,5 → A)', () => {
  const r = computeGpa([{ credits: 3, score: '8.45' }], true, 'tt08');
  assert.deepEqual(r.letters[0], { letter: 'A', point: 4, score: 8.5 });
  assert.equal(computeGpa([{ credits: 3, score: '8.44' }], true, 'tt08').letters[0].letter, 'B+');
  assert.equal(computeGpa([{ credits: 3, score: '3.95' }], true, 'tt08').letters[0].letter, 'D'); // 3,95 → 4,0
});

test('TT 56/2026 Điều 12 k4 (hiệu lực 07/7/2026): điểm học phần làm tròn đến phần trăm (8,45 vẫn là B/B+; 8,495 → 8,50 → A)', () => {
  assert.equal(REGS.tt56.scoreDigits, 2);
  assert.deepEqual(computeGpa([{ credits: 3, score: '8.45' }], true, 'tt56').letters[0], { letter: 'B+', point: 3.5, score: 8.45 });
  assert.equal(computeGpa([{ credits: 3, score: '8.45' }], false, 'tt56').letters[0].letter, 'B');
  assert.equal(computeGpa([{ credits: 3, score: '8.495' }], true, 'tt56').letters[0].letter, 'A');
  assert.equal(computeGpa([{ credits: 3, score: '3.99' }], true, 'tt56').letters[0].letter, 'F');
});

test('TT 56/2026 Điều 13 k5: điểm trung bình làm tròn đến hàng phần trăm rồi xếp loại (3,19697 → 3,20 → Giỏi); TT 08/2021 thì không', () => {
  const g = 105.5 / 33;
  assert.deepEqual(classifyGpa(g, 'vi', 'tt56'), { rank: 'Giỏi', text: '3.20', shown: '3,20', near: null });
  assert.deepEqual(classifyGpa(g, 'vi', 'tt08'), { rank: 'Khá', text: '3.196', shown: '3,196', near: 3.2 });
  assert.equal(classifyGpa(3.594, 'vi', 'tt56').rank, 'Giỏi');
  assert.equal(classifyGpa(3.595, 'vi', 'tt56').rank, 'Xuất sắc');
  assert.equal(classifyGpa(1.994, 'vi', 'tt56').rank, 'Yếu');
  assert.equal(classifyGpa(1.995, 'vi', 'tt56').rank, 'Trung bình');
});

test('Điểm gõ dấu phẩy, cờ học lại / không tính GPA: điểm cũ và môn không tính bị loại khỏi trung bình', () => {
  assert.equal(parseDec('7,5'), 7.5);
  assert.ok(Number.isNaN(parseDec('')));
  assert.ok(Number.isNaN(parseDec('7.5.1')));
  // Lần rớt 3,5 (F) + lần học lại 7,2 + môn 8,0: tính cả hai lần → 2,17; đánh dấu điểm cũ → 3,25.
  const all = computeGpa([{ credits: 3, score: '3,5' }, { credits: 3, score: '7,2' }, { credits: 3, score: '8,0' }], true);
  assert.equal(all.g4.toFixed(2), '2.17');
  const flagged = computeGpa([{ credits: 3, score: '3,5', flag: 'o' }, { credits: 3, score: '7,2', flag: 'r' }, { credits: 3, score: '8,0' }, { credits: 2, score: '9', flag: 'x' }], true);
  assert.equal(flagged.g4, 3.25);
  assert.deepEqual([flagged.credits, flagged.excluded, flagged.retake], [6, 5, 3]);
  assert.equal(flagged.letters[0].excluded, true);
  assert.equal(flagged.letters[1].excluded, undefined);
  assert.equal(classifyGpa(flagged.g4, 'vi').rank, 'Giỏi');
});

test('TT 08/2021 Điều 14 k3 và TT 56/2026 Điều 17 k3: hạng Xuất sắc, Giỏi giảm một mức; Điều 14 k1 b / Điều 17 k1 a: dưới Trung bình chưa đủ điều kiện', () => {
  assert.equal(REGS.tt08.retakePct, 5);
  assert.equal(REGS.tt56.retakePct, 10);
  assert.deepEqual(degreeClass(3.7, 'vi', 'tt08', true), { rank: 'Giỏi', index: 1, base: 'Xuất sắc', lowered: true, eligible: true });
  assert.equal(degreeClass(3.3, 'vi', 'tt56', true).rank, 'Khá');
  const kha = degreeClass(3.0, 'vi', 'tt08', true); // Khá không bị giảm
  assert.deepEqual([kha.rank, kha.lowered], ['Khá', false]);
  assert.equal(degreeClass(3.7, 'vi', 'tt08', false).rank, 'Xuất sắc');
  assert.equal(degreeClass(1.99, 'vi', 'tt08').eligible, false);
  assert.equal(degreeClass(2.0, 'vi', 'tt08').eligible, true);
  assert.equal(degreeClass(1.995, 'vi', 'tt56').eligible, true); // làm tròn 2,00
  assert.equal(degreeClass(3.7, 'en', 'tt08', true).rank, 'Very good');
});

test('Kế hoạch GPA: need = (mục tiêu × (C + R) − GPA × C) / R; báo không thể đạt khi vượt 4', () => {
  // GPA 3,05 sau 90 TC, còn 40 TC: Giỏi (3,2) cần 3,5375; Xuất sắc (3,6) cần 4,8375 → không thể.
  const a = planGpa({ gpa: 3.05, credits: 90, remaining: 40, target: 3.2 });
  assert.ok(Math.abs(a.need - 3.5375) < 1e-9);
  assert.deepEqual([a.reachable, a.secured], [true, false]);
  const b = planGpa({ gpa: 3.05, credits: 90, remaining: 40, target: 3.6 });
  assert.ok(Math.abs(b.need - 4.8375) < 1e-9);
  assert.equal(b.reachable, false);
  assert.ok(Math.abs(b.max - (3.05 * 90 + 160) / 130) < 1e-12);
  // Đã chắc chắn: GPA 3,9 sau 120 TC, còn 5 TC, mục tiêu 2,5.
  assert.equal(planGpa({ gpa: 3.9, credits: 120, remaining: 5, target: 2.5 }).secured, true);
  // Chưa có tín chỉ nào: cần đúng bằng mục tiêu.
  assert.equal(planGpa({ gpa: 0, credits: 0, remaining: 130, target: 3.2 }).need, 3.2);
  assert.equal(planGpa({ gpa: 3, credits: 90, remaining: 0, target: 3.2 }), null);
  assert.equal(planGpa({ gpa: 5, credits: 90, remaining: 10, target: 3.2 }), null);
  assert.equal(planGpa({ gpa: 3, credits: 90, remaining: 10, target: 4.5 }), null);
});

test('letterMix: 3,5375 trên thang có điểm cộng = 7,5% tín chỉ điểm A, còn lại B+; thang cơ bản = 53,75% A, còn lại B', () => {
  const p = letterMix(3.5375, true);
  assert.deepEqual([p.hi.letter, p.lo.letter], ['A', 'B+']);
  assert.ok(Math.abs(p.share - 0.075) < 1e-9);
  const q = letterMix(3.5375, false);
  assert.deepEqual([q.hi.letter, q.lo.letter], ['A', 'B']);
  assert.ok(Math.abs(q.share - 0.5375) < 1e-9);
  assert.equal(letterMix(4, true).hi.letter, 'A');
  assert.equal(letterMix(4.2, true), null);
  assert.equal(letterMix(0, true), null);
});

test('mergeGpa: cộng GPA tích lũy đã có với các môn vừa nhập', () => {
  const res = computeGpa([{ credits: 3, score: '8.2' }, { credits: 2, score: '7.5' }, { credits: 3, score: '6.8' }], true); // 3,00 trên 8 TC
  const m = mergeGpa('3,05', '90', res);
  assert.equal(m.credits, 98);
  assert.ok(Math.abs(m.g4 - (3.05 * 90 + 24) / 98) < 1e-12);
  assert.equal(m.hasPrev, true);
  assert.deepEqual(mergeGpa('', '', res), { g4: 3, credits: 8, hasPrev: false });
  assert.deepEqual(mergeGpa('5', '90', res), { g4: 3, credits: 8, hasPrev: false }); // GPA > 4: bỏ qua kỳ trước
  assert.equal(mergeGpa('', '', computeGpa([], true)), null);
  assert.deepEqual(mergeGpa('3.2', '100', computeGpa([], true)), { g4: 3.2, credits: 100, hasPrev: true });
});

test('Lưu/chia sẻ danh sách môn: mã hóa – giải mã, bỏ tên khi cần link ngắn, chặn ký tự phân tách và giới hạn số môn', () => {
  const list = [{ name: 'Toán~cao|cấp', credits: '3', score: '8,2', flag: 'r' }, { name: '', credits: '3', score: '', flag: '' }, { name: 'X', credits: '2', score: '7.5', flag: 'bad' }];
  const enc = encodeCourses(list);
  assert.equal(enc, 'Toán cao cấp~3~8.2~r|~3|X~2~7.5');
  assert.deepEqual(decodeCourses(enc), [
    { name: 'Toán cao cấp', credits: '3', score: '8.2', flag: 'r' },
    { name: '', credits: '3', score: '', flag: '' },
    { name: 'X', credits: '2', score: '7.5', flag: '' },
  ]);
  assert.equal(encodeCourses(list, false), '~3~8.2~r|~3|~2~7.5');
  assert.deepEqual(decodeCourses(''), []);
  assert.equal(decodeCourses(Array(200).fill('a~3~8').join('|')).length, MAX_COURSES);
  const evil = decodeCourses('<script>alert(1)</script>~<b>~"onx~zz')[0];
  assert.deepEqual([evil.credits, evil.score, evil.flag], ['', '', '']); // tín chỉ, điểm chỉ nhận số; cờ chỉ nhận r/o/x
});
