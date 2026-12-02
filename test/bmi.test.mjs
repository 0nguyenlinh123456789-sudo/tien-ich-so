import test from 'node:test';
import assert from 'node:assert/strict';
const { bmiOf, bmrOf, calorieTargets, MIN_KCAL } = await import('../src/lib/bmi.js');

test('Mifflin–St Jeor: BMR nam/nữ', () => {
  assert.equal(bmrOf({ h: 170, w: 65, a: 30, sex: 'm' }), 10 * 65 + 6.25 * 170 - 150 + 5);
  assert.equal(bmrOf({ h: 150, w: 45, a: 60, sex: 'f' }), 926.5);
  assert.equal(bmiOf(160, 64).toFixed(1), '25.0');
});

test('Không gợi ý giảm cân khi BMI < 23 (ngưỡng châu Á WHO WPRO 2000); thiếu cân thì ưu tiên tăng cân', () => {
  // Nữ 160 cm 42 kg 22 tuổi, vận động nhẹ: BMI 16,4, trước đây vẫn hiện "Giảm cân" 1.080 kcal.
  const t = calorieTargets({ h: 160, w: 42, a: 22, sex: 'f', act: 1.375 });
  assert.equal(t.showLose, false); assert.equal(t.lose, null);
  assert.equal(t.showGain, true); assert.equal(t.gainFirst, true);
  assert.equal(t.seeDoctor, true); // BMI < 17
  // Nữ 150 cm 45 kg 60 tuổi ít vận động: BMI 20, không có mục giảm cân (trước đây 612 kcal, dưới BMR 927).
  const u = calorieTargets({ h: 150, w: 45, a: 60, sex: 'f', act: 1.2 });
  assert.equal(u.showLose, false); assert.equal(u.lose, null);
});

test('Mức giảm cân không dưới max(BMR, 1.200 kcal nữ / 1.500 kcal nam) – Harvard Health "Calorie counting made easy"', () => {
  assert.deepEqual(MIN_KCAL, { f: 1200, m: 1500 });
  // Nữ 150 cm 60 kg 60 tuổi ít vận động: BMR 1.076,5, TDEE 1.291,8 → TDEE − 500 = 791,8 bị nâng lên 1.200.
  const t = calorieTargets({ h: 150, w: 60, a: 60, sex: 'f', act: 1.2 });
  assert.equal(t.showLose, true);
  assert.equal(t.lose, 1200); assert.equal(t.loseAtFloor, true);
  assert.ok(t.lose >= t.bmr);
  // Nam 175 cm 85 kg 35 tuổi vận động vừa: TDEE − 500 cao hơn mức sàn, giữ nguyên.
  const m = calorieTargets({ h: 175, w: 85, a: 35, sex: 'm', act: 1.55 });
  assert.equal(m.lose, m.tdee - 500); assert.equal(m.loseAtFloor, false);
  assert.equal(m.showGain, false); assert.equal(m.gain, null);
  // Nữ 145 cm 55 kg 70 tuổi ít vận động: TDEE < 1.200 → không đưa mức ăn kiêng nào.
  const s = calorieTargets({ h: 145, w: 55, a: 70, sex: 'f', act: 1.2 });
  assert.equal(s.showLose, true); assert.equal(s.lose, null);
  // BMI ≥ 30: khuyên gặp bác sĩ.
  assert.equal(calorieTargets({ h: 160, w: 80, a: 40, sex: 'f', act: 1.2 }).seeDoctor, true);
});

test('Ngưỡng BMI người lớn chỉ dùng từ 19 tuổi (Viện Dinh dưỡng: trẻ 5–19 tuổi dùng BMI theo tuổi, chuẩn WHO 2007)', async () => {
  const { ADULT_MIN_AGE, isAdultAge } = await import('../src/lib/bmi.js');
  assert.equal(ADULT_MIN_AGE, 19);
  // Bé trai 10 tuổi 140 cm 35 kg (BMI 17,9) trước đây bị xếp "Thiếu cân" theo ngưỡng 18,5 của người lớn.
  assert.equal(isAdultAge(10), false);
  assert.equal(isAdultAge(18), false);
  assert.equal(isAdultAge(19), true);
  assert.equal(isAdultAge(30), true);
  // Bỏ trống hoặc nhập sai tuổi: coi như người lớn (mặc định của công cụ).
  assert.equal(isAdultAge(''), true);
  assert.equal(isAdultAge(0), true);
  assert.equal(isAdultAge(NaN), true);
});
