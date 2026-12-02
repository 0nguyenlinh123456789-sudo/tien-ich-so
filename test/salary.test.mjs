import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { progressiveTax, grossToNet, netToGross, minWagePeriod, regionalMinWage, periodRange, toIsoDay, MIN_WAGE_PERIODS, pendingLegalUpdates } = await import('../src/lib/salary.js');

test('progressiveTax: mốc 10tr và 30tr', () => {
  assert.equal(progressiveTax(10_000_000).total, 500_000);
  assert.equal(progressiveTax(30_000_000).total, 2_500_000);
  assert.equal(progressiveTax(0).total, 0);
  assert.equal(progressiveTax(-5).total, 0);
});

test('grossToNet: Gross 20tr, vùng I, 0 người phụ thuộc → net 17.780.000', () => {
  assert.equal(grossToNet({ gross: 20_000_000, region: 1, dependents: 0 }).net, 17_780_000);
});

test('lương tối thiểu vùng NĐ 399/2026/NĐ-CP khoản 1 Điều 3, hiệu lực 01/01/2027 (khoản 1 Điều 5): 5,70 / 5,08 / 4,45 / 4,04 triệu', () => {
  assert.deepEqual([1, 2, 3, 4].map((r) => regionalMinWage(r, '2027-01-01')), [5_700_000, 5_080_000, 4_450_000, 4_040_000]);
  assert.equal(minWagePeriod('2027-01').source, 'NĐ 399/2026/NĐ-CP');
  assert.equal(minWagePeriod('2027-01').until, null);
});

test('lương tối thiểu vùng NĐ 293/2025/NĐ-CP áp dụng đến hết 31/12/2026', () => {
  assert.deepEqual([1, 2, 3, 4].map((r) => regionalMinWage(r, '2026-12-31')), [5_310_000, 4_730_000, 4_140_000, 3_700_000]);
  assert.equal(minWagePeriod('2026-12-31').until, '2027-01-01');
  // Ngày trước kỳ đầu tiên: dùng kỳ đầu tiên; vùng lạ: vùng I.
  assert.equal(regionalMinWage(1, '2025-06-01'), 5_310_000);
  assert.equal(regionalMinWage(9, '2027-03-01'), 5_700_000);
});

test('chọn kỳ theo lịch địa phương của Date (không theo UTC) và chuỗi YYYY-MM', () => {
  // 00:30 ngày 01/01/2027 giờ máy: đã sang kỳ mới dù UTC có thể còn là 31/12/2026.
  assert.equal(minWagePeriod(new Date(2027, 0, 1, 0, 30)).from, '2027-01-01');
  assert.equal(minWagePeriod(new Date(2026, 11, 31, 23, 59)).from, '2026-01-01');
  assert.equal(toIsoDay('2027-03'), '2027-03-01');
  assert.equal(toIsoDay(new Date(2026, 0, 5)), '2026-01-05');
  // Chuỗi sai định dạng → hôm nay (không ném lỗi).
  assert.equal(typeof minWagePeriod('abc').from, 'string');
  assert.equal(periodRange(MIN_WAGE_PERIODS[0]), '01/2026 – 12/2026');
  assert.equal(periodRange(MIN_WAGE_PERIODS[MIN_WAGE_PERIODS.length - 1]), 'từ 01/2027');
});

test('trần BHTN = 20 × lương tối thiểu vùng tại thời điểm đóng (khoản 2 Điều 34 Luật Việc làm 74/2025/QH15): Gross 150tr', () => {
  const old = grossToNet({ gross: 150_000_000, region: 1, date: '2026-12' });
  assert.equal(old.bhtnBase, 106_200_000);
  assert.equal(old.bhtn, 1_062_000);
  const neu = grossToNet({ gross: 150_000_000, region: 1, date: '2027-01' });
  assert.equal(neu.bhtnBase, 114_000_000);
  assert.equal(neu.bhtn, 1_140_000);
  assert.equal(neu.capUnemployment, 114_000_000);
  assert.equal(neu.minWagePeriod.source, 'NĐ 399/2026/NĐ-CP');
  // BHXH/BHYT không đổi theo lương tối thiểu vùng: trần 20 × lương cơ sở.
  assert.equal(neu.bhxh, old.bhxh);
  // Net → Gross giữ nguyên kỳ được chọn.
  assert.equal(netToGross({ net: neu.net, region: 1, date: '2027-01' }).gross, 150_000_000);
});

test('văn bản legal-watch gắn impact, mới hơn verifiedAt của tax-vn.json → báo chưa đối chiếu', () => {
  const items = [
    { code: '399/2026/NĐ-CP', date: '02/11/2026', impact: true, checkedAt: '2026-11-04' },
    { code: '418/2026/NĐ-CP', date: '20/11/2026', impact: false, checkedAt: '2026-11-25' },
    // Ký trước ngày đối chiếu nhưng cổng văn bản đăng muộn, legal-watch mới thấy sau đó.
    { code: '1/2026/TT-X', date: '28/11/2026', impact: true, checkedAt: '2026-12-03' }
  ];
  assert.deepEqual(pendingLegalUpdates(items, '2026-10-30').map((i) => i.code), ['399/2026/NĐ-CP', '1/2026/TT-X']);
  assert.deepEqual(pendingLegalUpdates(items, '2026-12-01').map((i) => i.code), ['1/2026/TT-X']);
  assert.deepEqual(pendingLegalUpdates(items, '2026-12-03'), []);
  // Không có checkedAt: dùng ngày ký. Dữ liệu hỏng không làm lỗi trang.
  assert.equal(pendingLegalUpdates([{ code: 'A', date: '05/01/2027', impact: true }], '2026-12-01').length, 1);
  assert.deepEqual(pendingLegalUpdates([null, { impact: true }], '2026-12-01'), []);
  assert.deepEqual(pendingLegalUpdates(undefined), []);
});

test('NĐ 424/2026/NĐ-CP k1 Đ3: employer TNLĐ-BNN rate is 0.3% for 01/02/2027–31/12/2027, 0.5% before and after', async () => {
  const { employerTnldRate, grossToNet } = await import('../src/lib/salary.js');
  assert.equal(employerTnldRate('2027-01-31'), 0.005);
  assert.equal(employerTnldRate('2027-02-01'), 0.003);
  assert.equal(employerTnldRate('2027-12-31'), 0.003);
  assert.equal(employerTnldRate('2028-01-01'), 0.005);
  assert.equal(grossToNet({ gross: 20000000, date: '2027-03-01' }).employer.tnld, 60000);
  assert.equal(grossToNet({ gross: 20000000, date: '2026-12-01' }).employer.tnld, 100000);
});
