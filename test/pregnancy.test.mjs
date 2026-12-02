import test from 'node:test';
import assert from 'node:assert/strict';
const P = await import('../src/lib/pregnancy.js');

test('Ngày: cộng trừ theo chuỗi YYYY-MM-DD, không lệch múi giờ', () => {
  assert.equal(P.addDays('2026-12-01', -14), '2026-11-17');
  assert.equal(P.addDays('2026-12-25', 10), '2027-01-04');
  assert.equal(P.addDays('2028-02-28', 2), '2028-03-01'); // năm nhuận
  assert.equal(P.addDays('2026-02-30', 1), ''); // ngày không có thật
  assert.equal(P.addDays('', 1), '');
  // Ngày mặc định lấy theo lịch địa phương: 00:30 ngày 01/12 (giờ máy) vẫn là 01/12, không lùi về 30/11 như toISOString().
  assert.equal(P.localYmd(new Date(2026, 11, 1, 0, 30)), '2026-12-01');
  assert.equal(P.minusMonths('2027-06-10', 2), '2027-04-10');
  assert.equal(P.minusMonths('2027-04-30', 2), '2027-02-28');
});

test('Ngày dự sinh: kỳ kinh cuối + 280 ngày (Naegele), chỉnh theo độ dài chu kỳ', () => {
  assert.deepEqual(P.dueDate({ method: 'lmp', date: '2026-09-01' }), { due: '2027-06-08', start: '2026-09-01' });
  assert.equal(P.dueDate({ method: 'lmp', date: '2026-09-01', cycle: 35 }).due, '2027-06-15');
  assert.equal(P.dueDate({ method: 'lmp', date: '2026-09-01', cycle: 21 }).due, '2027-06-01');
  assert.equal(P.dueDate({ method: 'lmp', date: '2026-09-01', cycle: 99 }).due, P.dueDate({ method: 'lmp', date: '2026-09-01', cycle: 45 }).due);
  assert.equal(P.dueDate({ method: 'lmp', date: '' }), null);
});

test('Ngày dự sinh từ ngày dự sinh đã biết, ngày thụ thai (+266), siêu âm (+280 − tuổi thai) và chuyển phôi IVF (+266 − tuổi phôi)', () => {
  assert.deepEqual(P.dueDate({ method: 'due', date: '2027-06-08' }), { due: '2027-06-08', start: '2026-09-01' });
  // Thụ thai 15/9/2026 = kỳ kinh cuối 01/9/2026 (chu kỳ 28 ngày).
  assert.equal(P.dueDate({ method: 'conception', date: '2026-09-15' }).due, '2027-06-08');
  // Siêu âm 24/11/2026 thấy thai 12 tuần 0 ngày: kỳ kinh quy đổi 01/9/2026.
  assert.equal(P.dueDate({ method: 'us', date: '2026-11-24', gaWeeks: 12, gaDays: 0 }).due, '2027-06-08');
  assert.equal(P.dueDate({ method: 'us', date: '2026-11-24', gaWeeks: 12, gaDays: 3 }).due, '2027-06-05');
  assert.equal(P.dueDate({ method: 'us', date: '2026-11-24', gaWeeks: 50 }), null);
  // IVF: phôi ngày 5 chuyển 20/9/2026 = thụ tinh 15/9; phôi ngày 3 chuyển 18/9/2026 cũng vậy.
  assert.equal(P.dueDate({ method: 'ivf', date: '2026-09-20', embryoDay: 5 }).due, '2027-06-08');
  assert.equal(P.dueDate({ method: 'ivf', date: '2026-09-18', embryoDay: 3 }).due, '2027-06-08');
  assert.equal(P.dueDate({ method: 'ivf', date: '2026-09-20', embryoDay: 9 }), null);
});

test('Tuổi thai, tam cá nguyệt và cảnh báo trên 42 tuần / ngày tương lai', () => {
  // Kỳ kinh quy đổi 01/9/2026; hôm nay 01/12/2026 = 91 ngày = 13 tuần 0 ngày.
  let g = P.gestation('2027-06-08', '2026-12-01');
  assert.deepEqual({ days: g.days, weeks: g.weeks, day: g.day, trimester: g.trimester, daysLeft: g.daysLeft, status: g.status },
    { days: 91, weeks: 13, day: 0, trimester: 2, daysLeft: 189, status: 'ok' });
  g = P.gestation('2027-06-08', '2026-11-30');
  assert.equal(g.weeks, 12); assert.equal(g.day, 6); assert.equal(g.trimester, 1);
  assert.equal(P.gestation('2027-06-08', '2027-03-09').trimester, 3); // 27 tuần 0 ngày
  // Quá ngày dự sinh nhưng chưa quá 42 tuần: vẫn hợp lệ.
  assert.equal(P.gestation('2027-06-08', '2027-06-22').status, 'ok');
  assert.equal(P.gestation('2027-06-08', '2027-06-23').status, 'over');
  // Kỳ kinh cuối hơn 300 ngày trước (lỗi cũ: hiện ngày rụng trứng trong quá khứ).
  assert.equal(P.gestation(P.dueDate({ method: 'lmp', date: '2025-11-09' }).due, '2026-12-01').status, 'over');
  assert.equal(P.gestation('2027-12-31', '2026-12-01').status, 'future');
  assert.equal(P.gestation('', '2026-12-01'), null);
});

test('Bộ Y tế QĐ 2818/QĐ-BYT ngày 07/9/2026 Điều 4 k2.2, Điều 5 k2.1: sàng lọc 11 tuần – 13 tuần 6 ngày, NIPT từ tuần 10, xét nghiệm 3 tháng giữa 14 – 21 tuần', () => {
  assert.deepEqual(P.SCREENING, [
    { key: 'nipt', fromDay: 70, toDay: null },
    { key: 'first', fromDay: 77, toDay: 97 },
    { key: 'second', fromDay: 98, toDay: 147 }
  ]);
  const k = P.keyDates('2027-06-08', '2026-12-01'); // kỳ kinh quy đổi 01/9/2026, hôm nay tròn 13 tuần
  const by = Object.fromEntries(k.map((x) => [x.key, x]));
  assert.deepEqual(k.map((x) => x.key), ['nipt', 'first', 'second', 'leave', 'due']);
  assert.equal(by.nipt.from, '2026-11-10');
  assert.equal(by.first.from, '2026-11-17'); assert.equal(by.first.to, '2026-12-07'); assert.equal(by.first.state, 'now');
  assert.equal(by.second.from, '2026-12-08'); assert.equal(by.second.to, '2027-01-26'); assert.equal(by.second.state, 'next');
  assert.equal(by.due.from, '2027-06-08'); assert.equal(by.due.state, 'next');
  assert.equal(P.keyDates('2027-06-08', '2026-12-08').find((x) => x.key === 'first').state, 'done');
  assert.deepEqual(P.keyDates('', '2026-12-01'), []);
});

test('BLLĐ 45/2019/QH14 Điều 139 k1 (sửa bởi Luật Dân số 113/2025/QH15 Điều 29 k1, hiệu lực 01/7/2026): mốc nghỉ thai sản sớm nhất = ngày dự sinh − 2 tháng', () => {
  assert.equal(P.LEAVE_MONTHS_BEFORE, 2);
  const leave = P.keyDates('2027-06-08', '2026-12-01').find((x) => x.key === 'leave');
  assert.equal(leave.from, '2027-04-08'); assert.equal(leave.state, 'next');
});

test('Ngày tròn từng tuần thai và ngày rụng trứng', () => {
  const w = P.weekStarts('2027-06-08');
  assert.equal(w.length, 40);
  assert.deepEqual(w[0], { week: 1, date: '2026-09-08' });
  assert.deepEqual(w[19], { week: 20, date: '2027-01-19' });
  assert.deepEqual(w[39], { week: 40, date: '2027-06-08' });
  assert.deepEqual(P.weekStarts(''), []);
  // Chu kỳ 28 ngày: rụng trứng ngày thứ 15 (kỳ kinh sau − 14 ngày); cửa sổ từ 5 ngày trước đến 1 ngày sau.
  assert.deepEqual(P.ovulation('2026-12-01', 28), {
    ovulation: '2026-12-15', fertileFrom: '2026-12-10', fertileTo: '2026-12-16', nextPeriod: '2026-12-29',
    next: ['2026-12-15', '2027-01-12', '2027-02-09']
  });
  assert.equal(P.ovulation('2026-12-01', 35).ovulation, '2026-12-22');
  assert.equal(P.ovulation('', 28), null);
});
