// BMI and daily-calorie helpers for the BMI tool (client side) and its tests.

// WHO Western Pacific Region (WPRO, 2000) Asia-Pacific BMI cut-offs.
export const BMI_BANDS = [
  { max: 18.5, vi: 'Thiếu cân', en: 'Underweight', c: '#0ea5e9' },
  { max: 23, vi: 'Bình thường', en: 'Normal', c: '#16a34a' },
  { max: 25, vi: 'Thừa cân', en: 'Overweight', c: '#f59e0b' },
  { max: 30, vi: 'Béo phì độ I', en: 'Obese I', c: '#ea580c' },
  { max: 99, vi: 'Béo phì độ II', en: 'Obese II', c: '#dc2626' }
];

// Lowest daily intake without medical supervision: Harvard Health Publishing, "Calorie counting made easy"
// ("should not fall below 1,200 a day in women or 1,500 a day in men, except under the supervision of a health professional").
export const MIN_KCAL = { f: 1200, m: 1500 };

// The adult cut-offs above (and the calorie targets below) apply from 19 years of age. Children and adolescents
// aged 5–19 are assessed with BMI-for-age z-scores (WHO Growth Reference 2007), under-5s with the WHO Child Growth
// Standards. Viện Dinh dưỡng (Bộ Y tế), "Hướng dẫn tự quản lý thừa cân, béo phì tại hộ gia đình" (viendinhduong.vn):
// "BMI theo tuổi z-score ≥1SD ở trẻ 5-19 tuổi và BMI ≥25 ở người trưởng thành"; "Đối với trẻ em dưới 19 tuổi …
// cần có bảng tra". The WHO LMS tables are not shipped with the site, so under-19s get no classification here.
export const ADULT_MIN_AGE = 19;
/** true when the adult BMI bands may be applied; a blank or invalid age counts as adult (the tool's default). */
export const isAdultAge = (age) => {
  const a = Number(age);
  return !(Number.isFinite(a) && a > 0) || a >= ADULT_MIN_AGE;
};

/** BMI from height in cm and weight in kg. */
export const bmiOf = (hCm, w) => w / ((hCm / 100) * (hCm / 100));

/**
 * Healthy ("Bình thường") weight range in whole kg for a height in cm: BMI 18,5–22,9 (WHO WPRO 2000).
 * Whole-kg bounds are the lightest and heaviest whole kg still in the band: the lower bound is rounded UP so it is
 * not itself underweight (146 cm: 39,4 → 40 kg, BMI 18,8); the upper bound is the heaviest whole kg below BMI 23
 * (146 cm: 49 kg, BMI 22,99; plain rounding gave 46 kg = BMI 23,1 "Thừa cân" at 141 cm).
 * exactLo/exactHi are the unrounded BMI 18,5 / 22,9 weights, used for "cần tăng/giảm X kg".
 * @returns {{ lo: number, hi: number, exactLo: number, exactHi: number } | null} null for a missing/invalid height
 */
export function healthyWeightRange(hCm) {
  const h = Number(hCm) / 100;
  if (!Number.isFinite(h) || h <= 0 || h > 3) return null;
  const exactLo = 18.5 * h * h, exactHi = 22.9 * h * h;
  return { lo: Math.ceil(exactLo - 1e-9), hi: Math.ceil(23 * h * h - 1e-9) - 1, exactLo, exactHi };
}

/** Mifflin–St Jeor resting energy (kcal/day): 10·kg + 6.25·cm − 5·age + 5 (men) or −161 (women). */
export const bmrOf = ({ h, w, a, sex }) => 10 * w + 6.25 * h - 5 * a + (sex === 'f' ? -161 : 5);

/**
 * Daily calorie targets that never push anyone below a safe floor.
 * - "lose" only when BMI ≥ 23 (Asian overweight cut-off), at TDEE − 500 but never below max(BMR, MIN_KCAL);
 *   null when that floor already reaches TDEE (eat to maintain and move more instead).
 * - "gain" only when BMI < 23, at TDEE + 300 (also never below the floor); `gainFirst` when underweight.
 * - `seeDoctor` when BMI < 17 or ≥ 30.
 * @param {{ h: number, w: number, a: number, sex: 'm'|'f', act: number }} p height cm, weight kg, age, sex, activity factor
 */
export function calorieTargets({ h, w, a, sex, act }) {
  const bmi = bmiOf(h, w);
  const bmr = bmrOf({ h, w, a, sex });
  const tdee = bmr * act;
  const floor = Math.max(bmr, MIN_KCAL[sex === 'f' ? 'f' : 'm']);
  const showLose = bmi >= 23;
  const lose = showLose && floor < tdee ? Math.max(tdee - 500, floor) : null;
  const showGain = bmi < 23;
  return {
    bmi, bmr, tdee, floor,
    showLose, lose, loseAtFloor: lose !== null && lose === floor,
    showGain, gain: showGain ? Math.max(tdee + 300, floor) : null, gainFirst: bmi < 18.5,
    seeDoctor: bmi < 17 || bmi >= 30
  };
}
