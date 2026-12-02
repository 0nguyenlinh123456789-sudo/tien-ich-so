// Build-time content generator for programmatic SEO pages.
// Every page gets real pre-computed numbers rendered as static HTML (not just an empty tool).
import { calcSalary, TAX_CONFIG, MIN_WAGE_PERIODS, periodRange } from './salary.js';
import { compareLoans } from './loan.js';
import { simulateFire } from './fire.js';
import { numerologyProfile, workingText } from './numerology.js';
import { solarToLunar, napAm, monthDays, evaluateDay, jdToDate, ratingReason, yearsOfChi } from './lunar.js';
import { toolUrl, recordUrl } from '../data/tools.js';
import { getAllRecords } from './routes.js';
import { liveSlugs } from './record-index.js';
import { electricBill, ELECTRIC_TIERS, TOP_TIER, compareTariffs } from './electric.js';
import { currentVat, vatCutActive } from './vat.js';
import { healthyWeightRange } from './bmi.js';
import { maternity, paternity, lumpSum, BASE_SALARY, splitYearsAt2014, pensionRate, fatherLumpSum, VOLUNTARY_MATERNITY } from './bhxh.js';
import { moneyToWords } from './numwords.js';
import { fmtMoney, fmtNum, fmtPct, escapeHtml } from './format.js';
import { retirementAge } from './retirement-age.js';
import { registrationFee, vneidCut, VNEID_CUT_MAX } from './registration-fee.js';
import { hourlyWage, nightRate, OT_RATES } from './overtime.js';
import { waterBill, WATER_REGIONS, WATER_VAT, drainageVat } from './water.js';
import { hkdTax, SECTORS as HKD_SECTORS, THRESHOLD as HKD_THRESHOLD } from './hkd.js';
import { severance, jobLoss, unemployment } from './severance.js';
import { classify, LEVELS, minFinalFor, LEVEL_EXAMPLES as GRADE_LEVEL_EXAMPLES } from './grade-avg.js';
import NUM from '../data/numerology.json';
import ADMIN from '../data/admin-units-2025.json';
import { createIndex as createAdminIndex, provinceWards } from './admin-lookup.js';

const ADMIN_INDEX = createAdminIndex(ADMIN);

// "1,2 tỷ", "40 triệu" – short Vietnamese money words for titles.
const vnd = (n) => {
  const x = Number(n) || 0;
  if (x >= 1e9) return `${String(+(x / 1e9).toFixed(2)).replace('.', ',')} tỷ`;
  if (x >= 1e6) return `${String(+(x / 1e6).toFixed(2)).replace('.', ',')} triệu`;
  return `${fmtNum(x)} đồng`;
};

// Meta description ≤ 155 ký tự, cắt ở ranh giới từ thay vì giữa chữ.
const cutDesc = (t) => (t.length <= 155 ? t : t.slice(0, 154).replace(/[\s,;:–-]+\S*$/, '') + '…');

const WD_VI = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const WD_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Slug các trang tiếng Việt đã xuất bản (đọc một lần lúc build), để trang "lịch âm ngày" chỉ nối sang ngày liền kề
// khi trang đó có thật. Kiểm thử truyền opts.recordSlugs thay cho danh sách này.
let PUBLISHED_SLUGS = null;
const publishedSlugs = () => {
  if (!PUBLISHED_SLUGS) {
    // Expired day/month pages (and pages flagged noindex) are still built but must not be linked: skip them here.
    try { PUBLISHED_SLUGS = new Set(liveSlugs(getAllRecords().filter((r) => r.lang === 'vi'))); } catch { PUBLISHED_SLUGS = new Set(); }
  }
  return PUBLISHED_SLUGS;
};

/**
 * @returns {{ title: string, description: string, h1: string, intro: string[], table: [string,string][], faq: {q:string,a:string}[] }}
 */
export function buildRecordContent(record, opts = {}) {
  // opts.now: ngày dùng cho các mức theo thời điểm (thuế GTGT); mặc định ngày build. Chỉ để kiểm thử.
  const buildNow = opts.now instanceof Date && Number.isFinite(opts.now.getTime()) ? opts.now : new Date();
  const lang = record.lang === 'en' ? 'en' : 'vi';
  const p = record.params || {};
  const vi = lang === 'vi';
  const m = (v) => fmtMoney(v, lang);
  let out;

  switch (record.tool) {
    case 'salary': {
      // Trang tĩnh: trần BHTN (20 × lương tối thiểu vùng, khoản 2 Điều 34 Luật Việc làm 74/2025/QH15) tính theo kỳ
      // mới nhất trong tax-vn.json (NĐ 399/2026/NĐ-CP từ 01/01/2027) và ghi rõ kỳ đó trong bài.
      const MW = MIN_WAGE_PERIODS[MIN_WAGE_PERIODS.length - 1];
      const r = calcSalary({ ...p, date: MW.from });
      const isNet = p.mode === 'net';
      const amountTxt = m(p.amount);
      const dep = Number(p.dependents) || 0;
      // Lương dưới lương tối thiểu vùng: mức tối thiểu tháng là mức thấp nhất cho người hưởng lương tháng làm đủ thời giờ
      // làm việc bình thường (khoản 1 Điều 4 NĐ 399/2026/NĐ-CP, hiệu lực 01/01/2027; các mức theo kỳ lấy từ tax-vn.json:
      // NĐ 293/2025/NĐ-CP cho 2026, khoản 1 Điều 3 NĐ 399/2026/NĐ-CP từ 01/01/2027). Trang tĩnh nên liệt kê mọi kỳ mà
      // mức Gross của trang thấp hơn mức của vùng đang tính, kèm các vùng mà mức này vẫn đạt mức tối thiểu.
      const regionKey = String(p.region || 1);
      const RN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
      const below = MIN_WAGE_PERIODS.filter((q) => r.gross > 0 && r.gross < (q.values[regionKey] || q.values['1']));
      const okRegions = (q) => [1, 2, 3, 4].filter((k) => r.gross >= q.values[String(k)]).map((k) => RN[k]);
      const minWageNote = !below.length ? [] : [vi
        ? `<b>Lưu ý:</b> lương Gross ${m(r.gross)} thấp hơn lương tối thiểu vùng ${RN[regionKey] || 'I'}: ${below.map((q) => `${m(q.values[regionKey] || q.values['1'])}/tháng (${periodRange(q, 'vi')}, ${escapeHtml(q.source)})`).join('; ')}. Lương tối thiểu tháng áp dụng cho người hưởng lương tháng làm đủ thời giờ làm việc bình thường, nên mức này chỉ đúng luật khi làm không trọn thời gian hoặc làm ở vùng có mức tối thiểu thấp hơn (${below.map((q) => `${periodRange(q, 'vi')}: ${okRegions(q).length ? 'vùng ' + okRegions(q).join(', ') : 'không vùng nào'}`).join('; ')}).`
        : `<b>Note:</b> a gross salary of ${m(r.gross)} is below the region ${RN[regionKey] || 'I'} minimum wage: ${below.map((q) => `${m(q.values[regionKey] || q.values['1'])}/month (${periodRange(q, 'en')}, ${escapeHtml(q.source)})`).join('; ')}. The monthly minimum applies to monthly-paid employees working full normal hours, so this figure is lawful only for part-time work or in a lower-wage region (${below.map((q) => `${periodRange(q, 'en')}: ${okRegions(q).length ? 'region ' + okRegions(q).join(', ') : 'no region'}`).join('; ')}).`];
      const minWageRows = !below.length ? [] : below.flatMap((q) => [1, 2, 3, 4].map((k) => [
        vi ? `Lương tối thiểu vùng ${RN[k]} (${periodRange(q, 'vi')})` : `Region ${RN[k]} minimum wage (${periodRange(q, 'en')})`,
        `${m(q.values[String(k)])}${r.gross >= q.values[String(k)] ? '' : (vi ? ' – cao hơn mức lương này' : ' – above this salary')}`
      ]));
      // Bảng theo số người phụ thuộc (chỉ trang Gross → Net): cùng mức Gross, 0/1/2 người phụ thuộc.
      const depRows = isNet ? [] : [0, 1, 2].filter((k) => k !== dep).map((k) => {
        const x = calcSalary({ ...p, dependents: k, date: MW.from });
        return [vi ? `Net nếu có ${k} người phụ thuộc` : `Net with ${k} dependent${k === 1 ? '' : 's'}`, vi ? `${m(x.net)} (thuế ${m(x.pit)})` : `${m(x.net)} (PIT ${m(x.pit)})`];
      });
      const minWageFaq = !below.length ? [] : [vi
        ? { q: `Lương ${amountTxt} có thấp hơn lương tối thiểu vùng không?`, a: `Có, nếu làm đủ thời gian ở vùng ${RN[regionKey] || 'I'}: lương tối thiểu vùng này là ${below.map((q) => `${m(q.values[regionKey] || q.values['1'])}/tháng (${periodRange(q, 'vi')}, ${q.source})`).join('; ')}. Mức lương thấp hơn chỉ đúng luật khi làm không trọn thời gian hoặc ở vùng có mức tối thiểu thấp hơn.` }
        : { q: `Is ${amountTxt} below the minimum wage?`, a: `Yes for full-time work in region ${RN[regionKey] || 'I'}: the minimum wage there is ${below.map((q) => `${m(q.values[regionKey] || q.values['1'])}/month (${periodRange(q, 'en')}, ${q.source})`).join('; ')}. A lower salary is lawful only for part-time work or in a lower-wage region.` }];
      out = vi
        ? {
            h1: isNet ? `Lương Net ${amountTxt} thì Gross bao nhiêu? (${TAX_CONFIG.effectiveFrom.slice(0, 4)})` : `Lương Gross ${amountTxt} nhận Net bao nhiêu? (${TAX_CONFIG.effectiveFrom.slice(0, 4)})`,
            intro: [
              isNet
                ? `Để thực nhận <b>${m(r.net)}</b> mỗi tháng${dep ? ` với ${dep} người phụ thuộc` : ''} tại vùng ${p.region || 1}, mức lương Gross cần thỏa thuận là <b>${m(r.gross)}</b>.`
                : `Với mức lương Gross <b>${m(r.gross)}</b>/tháng${dep ? `, ${dep} người phụ thuộc` : ', không có người phụ thuộc'}, vùng ${p.region || 1}, bạn thực nhận <b>${m(r.net)}</b>/tháng.`,
              `Người lao động đóng bảo hiểm bắt buộc ${m(r.insurance)} (BHXH ${m(r.bhxh)}, BHYT ${m(r.bhyt)}, BHTN ${m(r.bhtn)}) và thuế TNCN ${m(r.pit)}. Thuế suất thực tế ${fmtPct(r.effectiveTaxRate, 'vi', 2)}, tỷ lệ thực nhận ${fmtPct(r.takeHomeRate, 'vi', 1)}.`,
              `Doanh nghiệp phải chi tổng cộng ${m(r.employerCost)} cho vị trí này (gồm ${m(r.employer.total)} bảo hiểm phần công ty đóng). Cách tính áp dụng giảm trừ gia cảnh ${fmtNum(TAX_CONFIG.personalDeduction)} đ/tháng cho bản thân, ${fmtNum(TAX_CONFIG.dependentDeduction)} đ/người phụ thuộc và biểu thuế lũy tiến 5 bậc; trần đóng BHTN theo lương tối thiểu vùng ${periodRange(MW, 'vi')} (${escapeHtml(MW.source)}).`,
              ...minWageNote
            ],
            table: [
              ['Lương Gross', m(r.gross)], ['BHXH 8%', m(r.bhxh)], ['BHYT 1,5%', m(r.bhyt)], ['BHTN 1%', m(r.bhtn)],
              ['Giảm trừ gia cảnh', m(r.personalDeduction + r.dependentDeduction)], ['Thu nhập tính thuế', m(r.assessable)],
              ['Thuế TNCN', m(r.pit)], ['Lương Net', m(r.net)], ['Thu nhập Net cả năm', m(r.net * 12)],
              ...depRows, ...minWageRows
            ],
            faq: [
              { q: `Lương ${amountTxt} đóng bảo hiểm bao nhiêu?`, a: `Người lao động đóng ${m(r.insurance)}/tháng (10,5% trên lương đóng bảo hiểm, có áp trần).` },
              { q: `Lương ${amountTxt} có phải đóng thuế TNCN không?`, a: r.pit > 0 ? `Có, thuế TNCN là ${m(r.pit)}/tháng.` : `Không. Thu nhập tính thuế sau giảm trừ bằng 0 nên không phải nộp thuế TNCN.` },
              ...minWageFaq
            ]
          }
        : {
            h1: isNet ? `Net salary ${amountTxt}: what is the gross?` : `Gross salary ${amountTxt}: how much is take-home pay in Vietnam?`,
            intro: [
              isNet
                ? `To take home <b>${m(r.net)}</b> per month${dep ? ` with ${dep} dependent(s)` : ''}, the required gross salary is <b>${m(r.gross)}</b>.`
                : `A gross monthly salary of <b>${m(r.gross)}</b>${dep ? ` with ${dep} dependent(s)` : ''} results in a net income of <b>${m(r.net)}</b>.`,
              `Employee insurance is ${m(r.insurance)} and personal income tax is ${m(r.pit)} (effective rate ${fmtPct(r.effectiveTaxRate, 'en', 2)}).`,
              `Total employer cost: ${m(r.employerCost)}. Calculation uses the 2026 personal deduction of ${fmtNum(TAX_CONFIG.personalDeduction, 'en')} VND and the 5-bracket progressive tax; the unemployment-insurance cap uses the regional minimum wage ${periodRange(MW, 'en')} (${escapeHtml(MW.source)}).`,
              ...minWageNote
            ],
            table: [
              ['Gross', m(r.gross)], ['Social insurance 8%', m(r.bhxh)], ['Health insurance 1.5%', m(r.bhyt)], ['Unemployment 1%', m(r.bhtn)],
              ['Deductions', m(r.personalDeduction + r.dependentDeduction)], ['Assessable income', m(r.assessable)], ['PIT', m(r.pit)], ['Net', m(r.net)], ['Annual net', m(r.net * 12)],
              ...depRows, ...minWageRows
            ],
            faq: [{ q: `How much tax on ${amountTxt}?`, a: `${m(r.pit)} per month.` }, ...minWageFaq]
          };
      break;
    }
    case 'loan': {
      const c = compareLoans({ principal: p.principal, annualRate: p.rate, months: p.months, promoMonths: p.promoMonths || 0, promoRate: p.promoRate || 0 });
      const years = (Number(p.months) / 12).toLocaleString(vi ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 });
      // Khoản vay tiêu dùng ngắn hạn (≤ 60 tháng, không ưu đãi) hay được báo giá theo lãi phẳng: thêm phép so để người đọc
      // đối chiếu báo giá của công ty tài chính với lãi suất ngân hàng. effectiveRate = lãi suất tương đương trên dư nợ giảm dần.
      const flat = Number(p.months) <= 60 && !(Number(p.promoMonths) > 0) && c.flat.totalInterest > 0 ? c.flat : null;
      const effTxt = flat ? fmtNum(flat.effectiveRate, lang, 2) : '';
      // Mức 40% thu nhập là thông lệ thẩm định của ngân hàng, không phải giới hạn luật định – luôn ghi rõ như vậy.
      out = vi
        ? {
            h1: `Vay ${m(p.principal)} trong ${years} năm, lãi suất ${p.rate}%/năm trả bao nhiêu mỗi tháng?`,
            intro: [
              `Khoản vay <b>${m(p.principal)}</b>, thời hạn ${p.months} tháng, lãi suất ${p.rate}%/năm: nếu trả theo <b>dư nợ giảm dần</b>, kỳ đầu bạn trả ${m(c.reducing.firstPayment)} và giảm dần còn ${m(c.reducing.lastPayment)} ở kỳ cuối; tổng lãi ${m(c.reducing.totalInterest)}.`,
              `Nếu trả theo <b>niên kim (trả đều)</b>, mỗi tháng trả cố định khoảng ${m(c.annuity.firstPayment)}, tổng lãi ${m(c.annuity.totalInterest)} – cao hơn ${m(c.annuity.totalInterest - c.reducing.totalInterest)} so với dư nợ giảm dần.`,
              `Nhiều ngân hàng ước lượng tổng tiền trả nợ hằng tháng không quá khoảng 40% thu nhập (thông lệ thẩm định, không phải giới hạn do luật quy định); theo cách đó cần thu nhập khoảng ${m(c.annuity.firstPayment / 0.4)}/tháng cho khoản vay này.`,
              ...(flat ? [`Nếu mức ${p.rate}%/năm là <b>lãi phẳng</b> (tính trên dư nợ ban đầu, thường gặp ở vay tiêu dùng và mua trả góp), mỗi tháng bạn trả ${m(flat.firstPayment)}, tổng lãi ${m(flat.totalInterest)} – tương đương khoảng <b>${effTxt}%/năm</b> nếu tính trên dư nợ giảm dần như ngân hàng.`] : [])
            ],
            table: [
              ['Số tiền vay', m(p.principal)], ['Thời hạn', `${p.months} tháng`], ['Lãi suất', `${p.rate}%/năm`],
              ['Kỳ đầu (dư nợ giảm dần)', m(c.reducing.firstPayment)], ['Tổng lãi (dư nợ giảm dần)', m(c.reducing.totalInterest)],
              ['Trả đều (niên kim)', m(c.annuity.firstPayment)], ['Tổng lãi (niên kim)', m(c.annuity.totalInterest)],
              ...(flat ? [['Trả mỗi tháng nếu là lãi phẳng', m(flat.firstPayment)], ['Tổng lãi nếu là lãi phẳng', m(flat.totalInterest)], ['Lãi phẳng quy ra dư nợ giảm dần', `${effTxt}%/năm`]] : [])
            ],
            faq: [
              { q: `Vay ${m(p.principal)} mỗi tháng trả bao nhiêu?`, a: `Từ ${m(c.annuity.firstPayment)} (trả đều) đến ${m(c.reducing.firstPayment)} kỳ đầu (dư nợ giảm dần).` },
              ...(flat ? [{ q: `Lãi phẳng ${p.rate}%/năm khác gì ${p.rate}%/năm trên dư nợ giảm dần?`, a: `Lãi phẳng luôn tính trên số tiền vay ban đầu nên tổng lãi là ${m(flat.totalInterest)}, so với ${m(c.reducing.totalInterest)} khi tính trên dư nợ giảm dần. Quy đổi ra, lãi phẳng ${p.rate}%/năm trong ${p.months} tháng tương đương khoảng ${effTxt}%/năm.` }] : [])
            ]
          }
        : {
            h1: `Borrow ${m(p.principal)} for ${years} years at ${p.rate}%: monthly payment`,
            intro: [
              `Declining balance: first payment ${m(c.reducing.firstPayment)}, total interest ${m(c.reducing.totalInterest)}.`,
              `Annuity: fixed payment ${m(c.annuity.firstPayment)}, total interest ${m(c.annuity.totalInterest)}.`,
              `Monthly income needed if repayments are kept to 40% of income (a common bank rule of thumb, not a legal limit): ${m(c.annuity.firstPayment / 0.4)}.`,
              ...(flat ? [`If ${p.rate}% is a flat rate (charged on the original amount): ${m(flat.firstPayment)} a month, total interest ${m(flat.totalInterest)}, about ${effTxt}%/year on a declining balance.`] : [])
            ],
            table: [['Principal', m(p.principal)], ['Term', `${p.months} months`], ['Rate', `${p.rate}%`], ['First payment (declining)', m(c.reducing.firstPayment)], ['Annuity payment', m(c.annuity.firstPayment)], ['Total interest (annuity)', m(c.annuity.totalInterest)],
              ...(flat ? [['Monthly payment at a flat rate', m(flat.firstPayment)], ['Flat rate as a declining-balance rate', `${effTxt}%/year`]] : [])],
            faq: [{ q: `Monthly payment on ${m(p.principal)}?`, a: `${m(c.annuity.firstPayment)} with equal payments.` }]
          };
      break;
    }
    case 'fire': {
      // Bản ghi có thể giả định tiền góp tăng mỗi năm (contributionGrowth) – phải nói rõ, kèm phương án góp cố định để so.
      const r = simulateFire(p);
      const g = Number(p.contributionGrowth) || 0;
      const flat = g > 0 ? simulateFire({ ...p, contributionGrowth: 0 }) : null;
      const age = r.currentAge, Y = r.years;
      const monthly = Math.max(0, Number(p.monthly) || 0), initial = Math.max(0, Number(p.initial) || 0);
      const expenses = Math.max(0, Number(p.annualExpenses) || 0);
      const pc = (x) => (vi ? String(Number(x) || 0).replace('.', ',') : String(Number(x) || 0));
      const gTxt = pc(g), rTxt = pc(p.annualReturn), infTxt = pc(p.inflation), wrTxt = pc(Number(p.withdrawalRate) || 4);
      // Tiền góp tháng đầu cần để FIRE ở 45/50/55 tuổi (cùng giả định), chỉ với mốc còn ≥ 5 năm.
      const targets = [45, 50, 55].filter((a) => a - age >= 5).map((a) => [a, r.monthlyForAge(a)]).filter(([, x]) => x !== null);
      const need = r.notEarly ? targets.find(([a]) => a === 50) || targets[targets.length - 1] : null;
      out = vi
        ? {
            h1: `Tiết kiệm ${vnd(monthly)}/tháng${g ? `, mỗi năm tăng ${gTxt}%` : ''}, lãi ${rTxt}%/năm từ ${age} tuổi: ${r.notEarly ? 'có nghỉ hưu sớm được không?' : 'bao giờ nghỉ hưu sớm?'}`,
            intro: [
              `Góp ${vnd(monthly)}/tháng${g ? ` (mỗi năm tăng ${gTxt}%)` : ' cố định'} từ ${age} tuổi, lợi nhuận ${rTxt}%/năm: ${!r.fireAge
                ? `kế hoạch <b>chưa đạt tự do tài chính (FIRE) trong 70 năm</b>, nên chưa thể nghỉ hưu sớm.`
                : r.notEarly
                  ? `tới <b>tuổi ${r.fireAge}</b> mới đạt tự do tài chính (FIRE), ${r.lateNote('vi')}.`
                  : `bạn đạt tự do tài chính (FIRE) ở <b>tuổi ${r.fireAge}</b>, sau ${r.fireYear} năm.`}${need ? ` Muốn đạt FIRE ở tuổi ${need[0]}, cần góp khoảng <b>${m(need[1])}/tháng</b>${g ? ` ở năm đầu rồi tăng ${gTxt}% mỗi năm` : ''}.` : ''}`,
              `${initial ? `Bắt đầu với ${m(initial)}` : 'Bắt đầu từ 0 đồng'}, góp ${m(monthly)}/tháng ở năm đầu${g ? ` và tăng ${gTxt}% mỗi năm (năm thứ ${Y} góp khoảng ${m(r.finalMonthly)}/tháng)` : ' và giữ nguyên'}: sau ${Y} năm bạn đã góp tổng cộng ${m(r.finalContributed)} và có khoảng <b>${m(r.finalBalance)}</b>, trong đó tiền lãi kép là ${m(r.finalInterest)}.`,
              ...(flat ? [`Nếu giữ cố định ${m(monthly)}/tháng (tổng góp ${m(flat.finalContributed)}), sau ${Y} năm bạn có khoảng ${m(flat.finalBalance)}${flat.fireAge ? ` và đạt FIRE ở tuổi ${flat.fireAge}` : ', chưa đạt FIRE trong 70 năm'}.`] : []),
              `Con số FIRE theo giá hôm nay là ${m(r.fireNumberToday)} (chi tiêu ${m(expenses)}/năm ÷ ${wrTxt}%); với lạm phát ${infTxt}%/năm, mục tiêu này tăng dần theo thời gian.`
            ],
            table: [
              ['Tuổi bắt đầu', String(age)], ['Góp mỗi tháng (năm đầu)', m(monthly)], ['Tăng tiền góp', g ? `${gTxt}%/năm` : 'Không, góp cố định'],
              ...(g ? [[`Góp mỗi tháng ở năm thứ ${Y}`, m(r.finalMonthly)]] : []),
              ['Lợi nhuận', `${rTxt}%/năm`], [`Tổng tiền góp sau ${Y} năm`, m(r.finalContributed)], [`Tài sản sau ${Y} năm`, m(r.finalBalance)], ['Tiền lãi kép', m(r.finalInterest)],
              ...(flat ? [[`Tài sản sau ${Y} năm nếu góp cố định`, m(flat.finalBalance)]] : []),
              ['Con số FIRE (giá hôm nay)', m(r.fireNumberToday)], ['Tuổi FIRE', r.fireAge ? String(r.fireAge) : 'Chưa đạt trong 70 năm'],
              ...targets.map(([a, x]) => [`Góp/tháng (năm đầu) để FIRE ở tuổi ${a}`, m(x)])
            ],
            faq: [
              { q: `Tiết kiệm ${m(monthly)} mỗi tháng sau ${Y} năm được bao nhiêu?`, a: flat ? `Góp cố định ${m(monthly)}/tháng: khoảng ${m(flat.finalBalance)} (tổng góp ${m(flat.finalContributed)}). Nếu mỗi năm tăng tiền góp ${gTxt}%: khoảng ${m(r.finalBalance)} (tổng góp ${m(r.finalContributed)}). Lợi nhuận giả định ${rTxt}%/năm.` : `Khoảng ${m(r.finalBalance)} (tổng góp ${m(r.finalContributed)}) với lợi nhuận ${rTxt}%/năm.` },
              ...(need ? [{ q: `Cần tiết kiệm bao nhiêu mỗi tháng để đạt FIRE ở tuổi ${need[0]}?`, a: `Khoảng ${m(need[1])}/tháng${g ? ` ở năm đầu, sau đó tăng ${gTxt}% mỗi năm` : ''}, với lợi nhuận ${rTxt}%/năm, chi tiêu ${m(expenses)}/năm theo giá hôm nay và tỷ lệ rút ${wrTxt}%.` }] : [])
            ]
          }
        : {
            h1: `Invest ${m(monthly)}/month${g ? `, rising ${gTxt}% a year` : ''}, at ${rTxt}% from age ${age}: ${r.notEarly ? 'can you retire early?' : 'when can you retire?'}`,
            intro: [
              `Investing ${m(monthly)}/month${g ? ` (raised ${gTxt}% each year)` : ' (fixed)'} from age ${age} at ${rTxt}%/year, ${!r.fireAge
                ? `you do <b>not reach financial independence (FIRE) within 70 years</b>.`
                : r.notEarly
                  ? `you only reach financial independence (FIRE) at <b>age ${r.fireAge}</b>, ${r.lateNote('en')}.`
                  : `you reach financial independence (FIRE) at <b>age ${r.fireAge}</b>, after ${r.fireYear} years.`}${need ? ` To reach FIRE by ${need[0]} you would need about <b>${m(need[1])}/month</b>${g ? ` in year one, rising ${gTxt}% a year` : ''}.` : ''}`,
              `You contribute ${m(r.finalContributed)} over ${Y} years${g ? ` (about ${m(r.finalMonthly)}/month by year ${Y})` : ''}, growing to about <b>${m(r.finalBalance)}</b> (${m(r.finalInterest)} from compounding).`,
              ...(flat ? [`With a fixed ${m(monthly)}/month instead, you would have about ${m(flat.finalBalance)} after ${Y} years${flat.fireAge ? ` and reach FIRE at ${flat.fireAge}` : ' and not reach FIRE within 70 years'}.`] : []),
              `FIRE number in today’s money: ${m(r.fireNumberToday)} (yearly spending ÷ ${wrTxt}%).`
            ],
            table: [
              ['Starting age', String(age)], ['Monthly investment (year 1)', m(monthly)], ['Contribution growth', g ? `${gTxt}%/year` : 'None (fixed)'],
              ['Return', `${rTxt}%`], [`Total contributed (${Y}y)`, m(r.finalContributed)], [`Wealth after ${Y}y`, m(r.finalBalance)],
              ...(flat ? [[`Wealth after ${Y}y, fixed contributions`, m(flat.finalBalance)]] : []),
              ['FIRE number', m(r.fireNumberToday)], ['FIRE age', r.fireAge ? String(r.fireAge) : 'Not within 70 years'],
              ...targets.map(([a, x]) => [`Monthly (year 1) for FIRE by ${a}`, m(x)])
            ],
            faq: [{ q: `How much will ${m(monthly)}/month grow to?`, a: flat ? `About ${m(flat.finalBalance)} after ${Y} years if kept fixed, or ${m(r.finalBalance)} if raised ${gTxt}% a year (at ${rTxt}% return).` : `${m(r.finalBalance)} after ${Y} years.` }]
          };
      break;
    }
    case 'numerology': {
      const [y, mo, d] = String(p.dob).split('-').map(Number);
      const r = numerologyProfile({ day: d, month: mo, year: y, targetYear: p.targetYear });
      const lunar = solarToLunar(d, mo, y);
      const na = napAm(lunar.year);
      const mean = NUM.numbers[String(r.lifePath)][lang];
      const py = NUM.personalYear[String(r.personalYear)][lang];
      // Phép cộng ra con số chủ đạo, và cách đọc theo quy ước khác khi hai cách cho kết quả khác nhau (1 ↔ 10, 33 ↔ 6).
      const lp = r.working.lifePath;
      const calc = workingText(lp.digits, lp.steps);
      const altVi = !lp.differs ? '' : lp.value === 1
        ? ' Nhiều tài liệu ở Việt Nam (theo David A. Phillips) dừng ở tổng 10 và gọi đây là số chủ đạo 10.'
        : ` Trường phái David A. Phillips đọc kết quả này là ${lp.alt.label}.`;
      const altEn = !lp.differs ? '' : ` The David A. Phillips school reads this result as ${lp.alt.label}.`;
      out = vi
        ? {
            h1: `Sinh ngày ${d} tháng ${mo} năm ${y} mệnh gì? Thần số học & vận hạn ${p.targetYear}`,
            intro: [
              `Người sinh ngày ${d}/${mo}/${y} (âm lịch ${lunar.day}/${lunar.month}/${lunar.year}) là tuổi <b>${na.canChi}</b>, mệnh <b>${na.name}</b> (hành ${na.element}).`,
              `Theo Thần số học Pitago, con số chủ đạo là <b>${r.lifePath} – ${mean.title}</b> (${mean.keyword}). ${mean.strengths}`,
              `Cách tính (cộng mọi chữ số của ngày sinh rồi rút gọn): ${calc}.${altVi}`,
              `Năm ${p.targetYear} là <b>năm cá nhân số ${r.personalYear}</b>: ${py} Bốn đỉnh cao đời người rơi vào các tuổi ${r.peaks.map((x) => x.age).join(', ')}. Nội dung mang tính tham khảo, giải trí.`
            ],
            table: [['Âm lịch', `${lunar.day}/${lunar.month}/${lunar.year}`], ['Tuổi', na.canChi], ['Mệnh', `${na.name} (${na.element})`], ['Con số chủ đạo', String(r.lifePath)], ['Cách tính số chủ đạo', calc], ['Chỉ số ngày sinh', String(r.birthdayNumber)], ['Chỉ số thái độ', String(r.attitude)], [`Năm cá nhân ${p.targetYear}`, String(r.personalYear)], ['Các đỉnh cao (tuổi)', r.peaks.map((x) => `${x.age} (số ${x.number})`).join(', ')]],
            faq: [
              { q: `Sinh năm ${y} mệnh gì?`, a: `Người sinh năm âm lịch ${lunar.year} tuổi ${na.canChi}, mệnh ${na.name}.` },
              { q: `Sinh ngày ${d}/${mo}/${y} con số chủ đạo là mấy?`, a: `Con số chủ đạo là ${r.lifePath} – ${mean.title}: ${calc}.${altVi}` }
            ]
          }
        : {
            h1: `Born ${d}/${mo}/${y}: numerology & ${p.targetYear} forecast`,
            intro: [
              `Lunar date ${lunar.day}/${lunar.month}/${lunar.year}, zodiac year <b>${na.canChi}</b>, element <b>${na.en}</b> (${na.elementEn}).`,
              `Life Path <b>${r.lifePath} – ${mean.title}</b>. ${mean.strengths}`,
              `Working (add every digit of the birth date, then reduce): ${calc}.${altEn}`,
              `${p.targetYear} is <b>Personal Year ${r.personalYear}</b>: ${py} For reference and entertainment.`
            ],
            table: [['Lunar date', `${lunar.day}/${lunar.month}/${lunar.year}`], ['Element', `${na.en} (${na.elementEn})`], ['Life Path', String(r.lifePath)], ['Life Path working', calc], ['Attitude number', String(r.attitude)], [`Personal year ${p.targetYear}`, String(r.personalYear)], ['Pinnacle ages', r.peaks.map((x) => x.age).join(', ')]],
            faq: [{ q: `What is the life path for ${d}/${mo}/${y}?`, a: `${r.lifePath} – ${mean.title}: ${calc}.${altEn}` }]
          };
      break;
    }
    case 'goodday': {
      // Ngày kỵ và nguồn: src/lib/lunar.js. Chưa có tiêu chí riêng có nguồn cho từng việc, nên p.purpose không đổi
      // danh sách và không được đưa vào h1 như thể đã lọc riêng (các trang biến thể theo mục đích là trùng lặp).
      const days = monthDays(Number(p.month), Number(p.year));
      const good = days.filter((x) => x.rating === 'good');
      // Ngày hoàng đạo nhưng phạm ngày kỵ: nêu rõ để người đọc không nhầm là ngày tốt.
      const avoided = days.filter((x) => x.star.good && x.taboos.length);
      const tabooText = (x) => x.tabooNames.join(', ');
      const list = good.slice(0, 12).map((x) => `${(vi ? WD_VI : WD_EN)[x.weekday]} ${x.solar.day}/${x.solar.month} (${x.lunar.day}/${x.lunar.month} ${vi ? 'ÂL' : 'lunar'}, ${x.canChi.day})`);
      const TABOOS_VI = 'Tam Nương, Nguyệt Kỵ, Dương Công Kỵ, Thọ Tử, Sát Chủ';
      const purposeVi = ({ wedding: 'cưới hỏi', move: 'chuyển nhà', business: 'khai trương', travel: 'xuất hành', build: 'động thổ' })[p.purpose];
      out = vi
        ? {
            h1: `Ngày tốt tháng ${p.month} năm ${p.year}`,
            intro: [
              `Tháng ${p.month}/${p.year} có <b>${good.length} ngày hoàng đạo không phạm ngày kỵ</b> (${TABOOS_VI}): ${list.join('; ')}.`,
              avoided.length ? `Ngày hoàng đạo nhưng phạm ngày kỵ, nên tránh việc lớn: ${avoided.map((x) => `${x.solar.day}/${x.solar.month} (${tabooText(x)})`).join('; ')}.` : '',
              purposeVi ? `Danh sách này dùng chung cho mọi việc, kể cả ${purposeVi}; công cụ chưa xét tiêu chí riêng từng việc như 12 trực, Nhị thập bát tú hay tuổi Kim Lâu.` : '',
              `Nhập ngày sinh của một hoặc hai người (vd cô dâu và chú rể) vào công cụ bên dưới để đánh dấu thêm ngày hợp tuổi, ngày xung tuổi (lục xung) và xem giờ hoàng đạo từng ngày. Người sinh trước Tết được tính theo năm âm lịch trước đó. Thông tin để tham khảo, mang tính văn hóa.`
            ].filter(Boolean),
            table: good.slice(0, 12).map((x) => [`${WD_VI[x.weekday]} ${x.solar.day}/${x.solar.month}`, `ÂL ${x.lunar.day}/${x.lunar.month} · ${x.canChi.day} · ${x.star.vi}`]),
            faq: [{ q: `Tháng ${p.month}/${p.year} có bao nhiêu ngày tốt?`, a: `${good.length} ngày hoàng đạo không phạm ${TABOOS_VI}. Thông tin để tham khảo, mang tính văn hóa.` }]
          }
        : {
            h1: `Auspicious days in ${p.month}/${p.year}`,
            intro: [
              `${good.length} auspicious (Hoàng Đạo) days that avoid the traditional taboo days (Tam Nương, Nguyệt Kỵ, Dương Công Kỵ, Thọ Tử, Sát Chủ): ${list.join('; ')}.`,
              avoided.length ? `Hoàng Đạo days that fall on a taboo day, best avoided for major events: ${avoided.map((x) => `${x.solar.day}/${x.solar.month} (${tabooText(x)})`).join('; ')}.` : '',
              `Enter one or two birth dates below (for example bride and groom) to mark days that clash with each person's zodiac; anyone born before Tết counts under the previous lunar year. Cultural reference only.`
            ].filter(Boolean),
            table: good.slice(0, 12).map((x) => [`${WD_EN[x.weekday]} ${x.solar.day}/${x.solar.month}`, `Lunar ${x.lunar.day}/${x.lunar.month} · ${x.canChi.day} · ${x.star.en}`]),
            faq: [{ q: `How many good days in ${p.month}/${p.year}?`, a: `${good.length}, after removing the traditional taboo days.` }]
          };
      break;
    }
    case 'moneywords': {
      const cur = p.currency || 'VND';
      const words = moneyToWords(String(p.amount), cur, lang);
      const num = fmtNum(Number(p.amount), lang);
      out = vi
        ? {
            h1: `${num} ${cur === 'VND' ? 'đồng' : 'USD'} viết bằng chữ là gì?`,
            intro: [`Số tiền <b>${num} ${cur === 'VND' ? 'đ' : 'USD'}</b> viết bằng chữ: <b>${words}</b>.`, `Tiếng Anh: ${moneyToWords(String(p.amount), cur, 'en')}.`],
            table: [['Bằng số', num], ['Bằng chữ (VI)', words], ['Bằng chữ (EN)', moneyToWords(String(p.amount), cur, 'en')]],
            faq: [{ q: `${num} viết bằng chữ thế nào?`, a: words }]
          }
        : {
            h1: `${num} ${cur} in words`,
            intro: [`<b>${num} ${cur}</b> in words: <b>${words}</b>.`, `Vietnamese: ${moneyToWords(String(p.amount), cur, 'vi')}.`],
            table: [['Number', num], ['English', words], ['Vietnamese', moneyToWords(String(p.amount), cur, 'vi')]],
            faq: [{ q: `How to write ${num} in words?`, a: words }]
          };
      break;
    }
    case 'electric': {
      const k = Number(p.kwh);
      // Thuế GTGT theo ngày build (src/lib/vat.js): 8% đến hết 31/12/2026 (NQ 204/2025/QH15, NĐ 174/2025/NĐ-CP),
      // sau đó 10% (Luật Thuế GTGT 48/2024/QH15). Số chính dùng mức hiện hành, kèm số của mức còn lại để so.
      const vat = currentVat(buildNow), alt = vat === 0.08 ? 0.1 : 0.08;
      const vPct = Math.round(vat * 100), aPct = Math.round(alt * 100);
      const vatSrc = vatCutActive(buildNow) ? 'mức giảm áp dụng đến hết 31/12/2026 theo NQ 204/2025/QH15' : 'theo Luật Thuế GTGT 48/2024/QH15, mức giảm 8% đã hết hạn 31/12/2026';
      const rv = electricBill(k, vat), ra = electricBill(k, alt);
      const used = rv.rows.filter((x) => x.kwh > 0);
      const prev = electricBill(Math.max(0, k - 50), vat).total;
      // Biểu 5 bậc: QĐ 2892/QĐ-BCT ngày 31/10/2026, Phụ lục mục 4, áp dụng từ 01/11/2026 (src/lib/electric.js).
      const cmp = compareTariffs(k, vat);
      const cmpPct = fmtNum(Math.abs(cmp.pct * 100), 'vi', 1);
      const tierText = ELECTRIC_TIERS.map((t, i) => (t.to === Infinity ? `từ ${fmtNum(t.from)} kWh: ${fmtNum(t.price)} đ` : `${i === 0 ? `${fmtNum(t.to)} kWh đầu` : `${fmtNum(t.from)}–${fmtNum(t.to)}`}: ${fmtNum(t.price)} đ`)).join(', ');
      out = {
        h1: `${k} kWh điện bao nhiêu tiền?`,
        intro: [
          `Dùng <b>${k} kWh</b> điện sinh hoạt trong tháng, tiền điện là <b>${m(rv.total)}</b> (thuế GTGT ${vPct}%, ${vatSrc}) hoặc <b>${m(ra.total)}</b> nếu hóa đơn ghi thuế ${aPct}%. Chưa thuế: ${m(rv.subtotal)}, bình quân ${fmtNum(Math.round(rv.total / k))} đ/kWh.`,
          `Lượng điện này lên tới <b>bậc ${used.length}</b> trong biểu giá 5 bậc (Quyết định 2892/QĐ-BCT, áp dụng từ 1/11/2026). So với biểu 6 bậc cũ, hóa đơn ${Math.round(cmp.diff) === 0 ? 'không đổi' : `${cmp.diff < 0 ? 'giảm' : 'tăng'} ${m(Math.abs(cmp.diff))} (${cmpPct}%)`}. ${k > 50 ? `Nếu bớt 50 kWh, hóa đơn giảm khoảng ${m(rv.total - prev)}.` : ''}`,
          k > TOP_TIER.from - 1 ? `Phần từ ${fmtNum(TOP_TIER.from)} kWh trở lên bị tính giá cao nhất ${fmtNum(TOP_TIER.price)} đ/kWh, khoảng gấp đôi bậc 1 – máy lạnh, bình nóng lạnh là nguyên nhân thường gặp.` : `Một máy lạnh 1 HP chạy 8 giờ/ngày thường tiêu thụ khoảng 150–250 kWh/tháng tùy loại; dùng máy Inverter và để 26–27°C giúp giảm đáng kể.`
        ],
        table: used.map((x) => [`Bậc ${x.tier}: ${fmtNum(x.kwh)} kWh × ${fmtNum(x.price)} đ`, m(x.amount)]).concat([[`Thuế GTGT ${vPct}%`, m(rv.tax)], ['Tổng cộng', m(rv.total)]]),
        faq: [
          { q: `${k} số điện hết bao nhiêu tiền?`, a: `Khoảng ${m(rv.total)} gồm thuế ${vPct}%, theo giá điện sinh hoạt bậc thang hiện hành.` },
          { q: 'Giá điện tính theo bậc như thế nào?', a: `Theo Quyết định 2892/QĐ-BCT (từ 1/11/2026): ${tierText} (chưa thuế).` }
        ]
      };
      break;
    }
    case 'bmi': {
      const h = Number(p.h), w = Number(p.w), hm = h / 100;
      const bmi = w / (hm * hm);
      const BANDS = [[18.5, 'Thiếu cân', 'Underweight'], [23, 'Bình thường', 'Normal'], [25, 'Thừa cân', 'Overweight'], [30, 'Béo phì độ I', 'Obese I'], [99, 'Béo phì độ II', 'Obese II']];
      const band = BANDS.find((b) => bmi < b[0]);
      // Khoảng cân nặng bình thường: cận dưới làm tròn lên để không rơi vào 'Thiếu cân' (src/lib/bmi.js).
      const rg = healthyWeightRange(h);
      if (!rg || !(w > 0)) { out = { h1: record.title || record.slug, intro: [record.title || ''], table: [], faq: [] }; break; }
      const lo = rg.exactLo, hi = rg.exactHi, range = `${rg.lo}–${rg.hi} kg`;
      const d1 = (x) => fmtNum(x, 'vi', 1); // số thập phân tiếng Việt dùng dấu phẩy
      const diff = w > hi ? w - hi : w < lo ? lo - w : 0;
      const tdeeM = Math.round((10 * w + 6.25 * h - 5 * 30 + 5) * 1.375), tdeeF = Math.round((10 * w + 6.25 * h - 5 * 30 - 161) * 1.375);
      out = vi
        ? {
            h1: `Cao ${h}cm nặng ${w}kg có béo không?`,
            intro: [
              `Chiều cao ${h} cm, cân nặng ${w} kg có chỉ số <b>BMI ${d1(bmi)}</b>, thuộc nhóm <b>${band[1]}</b> theo ngưỡng cho người châu Á (WHO khu vực Tây Thái Bình Dương).`,
              `Cân nặng hợp lý cho người cao ${h} cm là <b>${range}</b>. ${diff ? `Bạn cần ${w > hi ? 'giảm' : 'tăng'} khoảng <b>${d1(diff)} kg</b> để vào mức bình thường.` : 'Bạn đang ở mức cân nặng bình thường.'}`,
              `Lượng calo để giữ cân (30 tuổi, vận động nhẹ): khoảng ${fmtNum(tdeeM)} kcal/ngày với nam, ${fmtNum(tdeeF)} kcal/ngày với nữ. Nhập tuổi và mức vận động thật của bạn ở công cụ bên dưới để tính chính xác hơn.`,
              // src/lib/bmi.js ADULT_MIN_AGE: ngưỡng người lớn chỉ dùng từ 19 tuổi (Viện Dinh dưỡng: trẻ 5–19 tuổi dùng BMI theo tuổi).
              `Cách xếp loại này dành cho <b>người từ 19 tuổi</b>. Với trẻ em và thiếu niên, BMI bình thường thay đổi theo tuổi và giới nên phải tra bảng BMI theo tuổi (chuẩn WHO 2007, có trên trang Viện Dinh dưỡng) hoặc hỏi bác sĩ nhi, không dùng các ngưỡng trên.`
            ],
            table: [['BMI', d1(bmi)], ['Phân loại (châu Á)', band[1]], ['Cân nặng chuẩn', range], ['Calo giữ cân (nam/nữ, 30 tuổi)', `${fmtNum(tdeeM)} / ${fmtNum(tdeeF)} kcal`]],
            faq: [{ q: `Cao ${h}cm nặng bao nhiêu là chuẩn?`, a: `Khoảng ${range} (BMI 18,5–22,9).` }, { q: 'BMI có đủ để biết béo hay không?', a: 'Không hoàn toàn: BMI không phân biệt cơ và mỡ. Hãy đo thêm vòng eo – nam trên 90 cm, nữ trên 80 cm là dấu hiệu mỡ bụng (ngưỡng châu Á).' }, { q: `Trẻ em cao ${h}cm nặng ${w}kg có béo không?`, a: 'Không dùng ngưỡng BMI người lớn cho người dưới 19 tuổi. Trẻ 5–19 tuổi được đánh giá bằng BMI theo tuổi và giới (chuẩn WHO 2007): hãy tra bảng trên trang Viện Dinh dưỡng hoặc hỏi bác sĩ nhi.' }]
          }
        : {
            h1: `BMI for ${h} cm and ${w} kg`,
            intro: [`At ${h} cm and ${w} kg your <b>BMI is ${bmi.toFixed(1)}</b>: <b>${band[2]}</b> on Asian cut-offs (WHO Western Pacific).`, `A healthy weight for ${h} cm is <b>${range}</b>${diff ? `; that is ${diff.toFixed(1)} kg ${w > hi ? 'less' : 'more'} than now` : ''}.`, 'These cut-offs are for adults aged 19 and over. Children and teenagers are assessed with BMI-for-age (WHO 2007 reference), not with the bands above.'],
            table: [['BMI', bmi.toFixed(1)], ['Category (Asian)', band[2]], ['Healthy weight', `${range}`]],
            faq: [{ q: `What is a healthy weight at ${h} cm?`, a: `${range}.` }]
          };
      break;
    }
    case 'forms': {
      const K = {
        nghiviec: { name: p.alias || 'đơn xin nghỉ việc', parts: ['Quốc hiệu, tiêu ngữ', 'Kính gửi: Ban Giám đốc / Phòng Nhân sự', 'Họ tên, chức vụ, bộ phận', 'Ngày nghỉ việc dự kiến', 'Lý do nghỉ', 'Cam kết bàn giao công việc', 'Ngày tháng, chữ ký'] },
        nghiphep: { name: 'đơn xin nghỉ phép', parts: ['Quốc hiệu, tiêu ngữ', 'Kính gửi: Trưởng bộ phận / Ban Giám đốc', 'Họ tên, chức vụ, bộ phận', 'Nghỉ từ ngày … đến ngày …', 'Lý do', 'Người nhận bàn giao', 'Ngày tháng, chữ ký'] },
        nghihoc: { name: 'đơn xin nghỉ học', parts: ['Quốc hiệu, tiêu ngữ', 'Kính gửi: Giáo viên chủ nhiệm', 'Họ tên học sinh, lớp, trường', 'Nghỉ từ ngày … đến ngày …', 'Lý do', 'Cam kết chép bài', 'Chữ ký học sinh và phụ huynh'] },
        uyquyen: { name: 'giấy ủy quyền', parts: ['Quốc hiệu, tiêu ngữ', 'Thông tin người ủy quyền (họ tên, CCCD)', 'Thông tin người được ủy quyền', 'Nội dung, phạm vi ủy quyền', 'Thời hạn ủy quyền', 'Cam kết trách nhiệm', 'Chữ ký người ủy quyền'] },
        emailcv: { name: 'email gửi CV', parts: ['Tiêu đề: [Ứng tuyển] Vị trí – Họ tên', 'Lời chào đúng người nhận', 'Vị trí ứng tuyển và nguồn tin', 'Kinh nghiệm nổi bật (2–3 câu)', 'Ngày có thể bắt đầu', 'Nhắc file CV đính kèm', 'Chữ ký: họ tên, số điện thoại'] },
        xinviec: { name: 'đơn xin việc', parts: ['Quốc hiệu, tiêu ngữ', 'Kính gửi: Phòng Nhân sự công ty', 'Họ tên, ngày sinh', 'Vị trí ứng tuyển, nguồn tin tuyển dụng', 'Kinh nghiệm, kỹ năng nổi bật', 'Ngày có thể bắt đầu', 'Chữ ký, hồ sơ đính kèm'] }
      }[p.kind];
      // "Thôi việc" và "nghỉ việc" dùng chung mẫu đơn (kind nghiviec) nhưng khác ý định tìm kiếm:
      // thôi việc = thủ tục chấm dứt HĐLĐ; nghỉ việc = cách viết đơn lịch sự. Nội dung tách hẳn để tránh trùng lặp.
      // Căn cứ: Bộ luật Lao động 45/2019/QH14 – Điều 35 (báo trước), Điều 40 (nghỉ trái luật), Điều 46 (trợ cấp thôi việc), Điều 48 (thanh toán khi chấm dứt).
      if (p.kind === 'nghiviec' && /thôi việc/i.test(p.alias || '')) {
        out = {
          h1: record.title,
          description: 'Thủ tục thôi việc theo Điều 35 BLLĐ 2019: báo trước 45 ngày, 30 ngày hoặc 3 ngày làm việc tùy hợp đồng, trường hợp không cần báo trước, trợ cấp sau nghỉ.',
          intro: [
            `Đơn xin thôi việc là văn bản người lao động dùng để <b>đơn phương chấm dứt hợp đồng lao động</b> theo Điều 35 Bộ luật Lao động 2019. Điền thông tin ở công cụ bên dưới rồi bấm <b>In / Lưu PDF</b>; dữ liệu không rời máy bạn.`,
            `<b>Thời hạn báo trước</b> (khoản 1 Điều 35): ít nhất <b>45 ngày</b> với hợp đồng không xác định thời hạn, <b>30 ngày</b> với hợp đồng xác định thời hạn từ 12 đến 36 tháng, <b>3 ngày làm việc</b> với hợp đồng dưới 12 tháng. Một số ngành nghề đặc thù có thời hạn riêng. Ngày nghỉ ghi trong đơn nên tính từ ngày công ty nhận đơn.`,
            `<b>Không cần báo trước</b> (khoản 2 Điều 35) khi: không được bố trí đúng công việc, địa điểm, điều kiện đã thỏa thuận; không được trả đủ lương hoặc trả không đúng hạn; bị ngược đãi, quấy rối tình dục; lao động nữ mang thai phải nghỉ theo chỉ định; đủ tuổi nghỉ hưu; người sử dụng lao động cung cấp thông tin không trung thực khi giao kết hợp đồng.`,
            `<b>Nghỉ không đúng luật</b> (không báo trước đủ ngày, không thuộc khoản 2) thì không được trợ cấp thôi việc và phải bồi thường cho người sử dụng lao động (Điều 40).`,
            `<b>Sau khi chấm dứt hợp đồng</b>: hai bên thanh toán đầy đủ các khoản trong thời hạn luật định; công ty phải hoàn thành thủ tục xác nhận thời gian đóng bảo hiểm xã hội và trả lại bản chính giấy tờ đã giữ (Điều 48). Nếu làm việc thường xuyên từ đủ 12 tháng, bạn được trợ cấp thôi việc nửa tháng lương cho mỗi năm làm việc chưa đóng bảo hiểm thất nghiệp (Điều 46) – xem <a href="/tai-chinh/tinh-tro-cap-thoi-viec">công cụ tính trợ cấp thôi việc</a>.`
          ],
          table: [
            ['Bước 1', 'Xác định loại hợp đồng để biết số ngày phải báo trước'],
            ['Bước 2', 'Nộp đơn cho người có thẩm quyền, giữ bản có ký nhận hoặc email xác nhận ngày nhận'],
            ['Bước 3', 'Tiếp tục làm việc hết thời hạn báo trước, bàn giao công việc, tài sản'],
            ['Bước 4', 'Nhận lương còn lại, phép năm chưa nghỉ, trợ cấp thôi việc (nếu đủ điều kiện)'],
            ['Bước 5', 'Nhận xác nhận thời gian đóng BHXH và bản chính giấy tờ đã nộp'],
            ['Bước 6', 'Nếu chưa có việc mới: làm hồ sơ hưởng trợ cấp thất nghiệp tại trung tâm dịch vụ việc làm']
          ],
          faq: [
            { q: 'Xin thôi việc phải báo trước bao nhiêu ngày?', a: '45 ngày (HĐ không xác định thời hạn), 30 ngày (HĐ 12–36 tháng), 3 ngày làm việc (HĐ dưới 12 tháng) – khoản 1 Điều 35 Bộ luật Lao động 2019.' },
            { q: 'Nghỉ ngang không báo trước đủ ngày thì sao?', a: 'Đó là đơn phương chấm dứt trái luật: không được trợ cấp thôi việc và phải bồi thường cho người sử dụng lao động (Điều 40 Bộ luật Lao động 2019).' },
            { q: 'Thôi việc xong cần nhận lại những gì?', a: 'Lương và các khoản còn lại, trợ cấp thôi việc nếu đủ điều kiện, xác nhận thời gian đóng bảo hiểm xã hội và bản chính giấy tờ công ty đã giữ (Điều 48 Bộ luật Lao động 2019).' }
          ]
        };
        break;
      }
      const notice = p.kind === 'nghiviec'
        ? [`Một lá đơn xin nghỉ việc tốt chỉ cần <b>ngắn gọn và lịch sự</b>: ngày nghỉ dự kiến, lý do nêu trung tính, lời cảm ơn công ty và cam kết bàn giao. Đơn được lưu trong hồ sơ nhân sự, nên giữ giọng văn tôn trọng dù bạn rời đi vì lý do gì.`,
           `<b>Cách ghi lý do:</b> chọn lý do thật nhưng không đổ lỗi, ví dụ "theo định hướng phát triển nghề nghiệp mới", "vì lý do gia đình", "chuyển nơi sinh sống", "để tiếp tục học tập". Tránh chỉ trích quản lý, đồng nghiệp hay so sánh lương trong đơn; những góp ý đó nên để buổi trao đổi trực tiếp.`,
           `<b>Nên nói chuyện với quản lý trực tiếp trước</b>, rồi mới gửi đơn chính thức qua email hoặc bản in. Ngày nghỉ ghi trong đơn phải tôn trọng thời hạn báo trước theo loại hợp đồng – xem chi tiết thủ tục ở <a href="/cong-cu/mau-don-xin-thoi-viec">mẫu đơn xin thôi việc và thời hạn báo trước</a>.`]
        : p.kind === 'nghiphep'
          ? [`Người lao động làm đủ 12 tháng được nghỉ hằng năm hưởng nguyên lương ít nhất <b>12 ngày làm việc</b> (Điều 113 Bộ luật Lao động 2019); điều kiện nặng nhọc, độc hại được nhiều hơn.`]
          : [];
      out = {
        description: p.kind === 'nghiviec' ? 'Cách viết đơn xin nghỉ việc lịch sự: ghi lý do trung tính, lời cảm ơn, cam kết bàn giao, kèm câu mẫu từng phần. Điền online, in hoặc lưu PDF miễn phí.' : undefined,
        h1: record.title,
        intro: [
          `Điền thông tin ở công cụ bên dưới, ${K.name} hiện ngay theo đúng bố cục, rồi bấm <b>In / Lưu PDF</b>. Không cần đăng ký, dữ liệu không rời máy bạn.`,
          ...notice,
          `Pháp luật không bắt buộc một mẫu cố định cho ${K.name}; điều quan trọng là nội dung rõ ràng, có ngày và chữ ký. Nếu công ty, nhà trường có mẫu riêng, hãy dùng mẫu đó.`
        ],
        table: p.kind === 'nghiviec'
          ? [
              ['Mở đầu', 'Em/Tôi tên là …, hiện là … tại bộ phận …'],
              ['Đề nghị', 'Em xin phép được nghỉ việc kể từ ngày …'],
              ['Lý do', 'Vì lý do gia đình / theo định hướng nghề nghiệp mới …'],
              ['Cảm ơn', 'Em chân thành cảm ơn Ban Giám đốc và anh chị đã hướng dẫn, tạo điều kiện trong thời gian qua.'],
              ['Bàn giao', 'Em sẽ bàn giao đầy đủ công việc, tài liệu cho … trước ngày nghỉ.'],
              ['Kết', 'Kính mong Ban Giám đốc xem xét, chấp thuận. Trân trọng.']
            ]
          : K.parts.map((x, i) => [`Phần ${i + 1}`, x]),
        faq: p.kind === 'nghiviec'
          ? [{ q: 'Nên ghi lý do nghỉ việc thế nào cho khéo?', a: 'Ngắn gọn, trung tính và đúng sự thật: lý do gia đình, sức khỏe, học tập, chuyển nơi ở hoặc định hướng nghề nghiệp mới. Không cần kể chi tiết hay phàn nàn trong đơn.' }, { q: 'Đơn xin nghỉ việc có cần viết tay không?', a: 'Không bắt buộc. Đơn đánh máy có chữ ký đều hợp lệ; chỉ cần thể hiện rõ ngày nghỉ và được gửi cho người sử dụng lao động.' }, { q: 'Có nên báo quản lý trước khi nộp đơn?', a: 'Nên. Trao đổi trực tiếp giúp hai bên thống nhất ngày nghỉ, kế hoạch bàn giao và giữ quan hệ tốt; đơn chính thức gửi sau để làm căn cứ.' }]
          : [{ q: `${K.name[0].toUpperCase() + K.name.slice(1)} gồm những nội dung gì?`, a: K.parts.join('; ') + '.' }]
      };
      break;
    }
    case 'lunar': {
      if (!p.d) {
      const mm = Number(p.m), yy = Number(p.y);
      const days = monthDays(mm, yy);
      const first = days[0], last = days[days.length - 1];
      const good = days.filter((x) => x.star.good).map((x) => x.solar.day);
      // Ngày kỵ (nguồn trong src/lib/lunar.js): Dương Công Kỵ, Thọ Tử, Sát Chủ theo bảng tháng âm; Tam Nương, Nguyệt Kỵ quá
      // phổ biến (9 ngày/tháng) nên chỉ ghi trong bảng, không liệt kê ở đoạn mở đầu.
      const major = days.filter((x) => x.taboos.some((k) => k !== 'tamNuong' && k !== 'nguyetKy'));
      const special = days.filter((x) => x.lunar.day === 1 || x.lunar.day === 15).map((x) => `${x.solar.day}/${mm} (${x.lunar.day === 1 ? 'mùng 1' : 'rằm'} tháng ${x.lunar.month}${x.lunar.leap ? ' nhuận' : ''})`);
      out = {
        h1: `Lịch âm tháng ${mm} năm ${yy} – Lịch vạn niên`,
        intro: [
          `Tháng ${mm}/${yy} dương lịch bắt đầu ngày <b>${first.lunar.day}/${first.lunar.month}${first.lunar.leap ? ' nhuận' : ''}</b> và kết thúc ngày <b>${last.lunar.day}/${last.lunar.month}${last.lunar.leap ? ' nhuận' : ''}</b> âm lịch, năm ${first.canChi.year}${first.canChi.year !== last.canChi.year ? ` – ${last.canChi.year}` : ''}.`,
          special.length ? `Ngày mùng 1 và rằm trong tháng: ${special.join('; ')}.` : '',
          `Ngày hoàng đạo: ${good.join(', ')}. Bảng dưới liệt kê ngày âm, can chi, ngày hoàng đạo/hắc đạo và ngày kỵ của cả tháng.`,
          major.length ? `Ngày phạm Dương Công Kỵ, Thọ Tử hoặc Sát Chủ (sách lịch cổ ghi là ngày kỵ): ${major.map((x) => `${x.solar.day}/${mm} (${x.tabooNames.join(', ')})`).join('; ')}. Thông tin để tham khảo, mang tính văn hóa.` : ''
        ].filter(Boolean),
        table: days.map((x) => [`${WD_VI[x.weekday]} ${x.solar.day}/${mm}`, `${x.lunar.day}/${x.lunar.month}${x.lunar.leap ? 'N' : ''} · ${x.canChi.day} · ${x.star.good ? 'Hoàng đạo' : 'Hắc đạo'}${x.taboos.length ? ` · ${x.tabooNames.join(', ')}` : ''}`]),
        faq: [{ q: `Ngày 1/${mm}/${yy} là bao nhiêu âm?`, a: `Ngày ${first.lunar.day} tháng ${first.lunar.month}${first.lunar.leap ? ' nhuận' : ''} năm ${first.canChi.year}.` }, ...(special.length ? [{ q: `Rằm, mùng 1 tháng này vào ngày nào?`, a: special.join('; ') + '.' }] : [])]
      };
      break;
    }
      const e = evaluateDay(Number(p.d), Number(p.m), Number(p.y));
      const l = e.lunar;
      const leap = l.leap ? ' (nhuận)' : '';
      // Xếp loại theo tiêu chí có nguồn trong src/lib/lunar.js (hoàng đạo/hắc đạo và các ngày kỵ); tuổi xung chỉ theo lục xung.
      const ratingVi = { good: 'Tốt', normal: 'Bình thường', bad: 'Xấu' }[e.rating];
      const hoursVi = e.hours.map((x) => `${x.name} (${x.range})`).join(', ');
      const clashYears = yearsOfChi(e.clash.chi).join(', ');
      // Ngày liền trước, liền sau: nối tới trang ngày nếu đã xuất bản, chưa có thì mở công cụ đã điền sẵn ngày đó.
      const slugs = opts.recordSlugs ? new Set(opts.recordSlugs) : publishedSlugs();
      const lunarTool = toolUrl('lunar', 'vi');
      const link = (href, text) => `<a class="inline-block py-2 font-semibold text-brand-700 underline" href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;
      const dayLink = (delta, text) => {
        const s = jdToDate(l.jd + delta);
        const slug = `lich-am-ngay-${s.day}-thang-${s.month}-nam-${s.year}`;
        const href = slugs.has(slug) ? recordUrl({ section: 'life', lang: 'vi', slug }) : `${lunarTool}?d=${s.day}&m=${s.month}&y=${s.year}`;
        return link(href, text(`${WD_VI[new Date(s.year, s.month - 1, s.day).getDay()]} ${s.day}/${s.month}/${s.year}`));
      };
      const monthSlug = `lich-am-thang-${Number(p.m)}-nam-${Number(p.y)}`;
      const monthHref = slugs.has(monthSlug) ? recordUrl({ section: 'life', lang: 'vi', slug: monthSlug }) : `${lunarTool}?m=${Number(p.m)}&y=${Number(p.y)}`;
      out = {
        h1: `Lịch âm ngày ${p.d}/${p.m}/${p.y}`,
        intro: [
          `${WD_VI[e.weekday]}, ngày ${p.d}/${p.m}/${p.y} dương lịch là <b>ngày ${l.day} tháng ${l.month}${leap} năm ${e.canChi.year}</b> âm lịch.`,
          `Ngày ${e.canChi.day}, tháng ${e.canChi.month}. Đây là ngày <b>${e.star.good ? 'hoàng đạo' : 'hắc đạo'}</b> (sao ${e.star.vi})${e.taboos.length ? `, phạm ${e.tabooNames.join(', ')}` : ''}${l.day === 1 ? ' – mùng 1 âm lịch' : l.day === 15 ? ' – ngày rằm' : ''}.`,
          `Giờ hoàng đạo: ${hoursVi}.`,
          `Tiết khí: <b>${e.term.vi}</b>${e.term.starts ? ' (bắt đầu từ ngày này)' : ''}. Tuổi xung với ngày theo lục xung: tuổi <b>${e.clash.name}</b> (sinh các năm âm lịch ${clashYears}).`,
          `Xếp loại chung: <b>${ratingVi}</b>, vì đây là ${ratingReason(e, 'vi')}. Thông tin để tham khảo, mang tính văn hóa.`,
          `${dayLink(-1, (t) => `← ${t}`)} · ${dayLink(1, (t) => `${t} →`)} · ${link(monthHref, `Lịch âm tháng ${Number(p.m)}/${Number(p.y)}`)} · ${link(`${toolUrl('goodday', 'vi')}?month=${Number(p.m)}&year=${Number(p.y)}`, `Ngày tốt tháng ${Number(p.m)}/${Number(p.y)}`)}`
        ],
        table: [['Dương lịch', `${WD_VI[e.weekday]}, ${p.d}/${p.m}/${p.y}`], ['Âm lịch', `${l.day}/${l.month}${leap}/${l.year}`], ['Can chi ngày', e.canChi.day], ['Can chi tháng', e.canChi.month], ['Năm', e.canChi.year], ['Tiết khí', e.term.vi], ['Ngày', e.star.good ? `Hoàng đạo (${e.star.vi})` : `Hắc đạo (${e.star.vi})`], ...(e.taboos.length ? [['Ngày kỵ', e.tabooNames.join(', ')]] : []), ['Xếp loại', ratingVi], ['Tuổi xung (lục xung)', e.clash.name], ['Giờ hoàng đạo', hoursVi]],
        faq: [
          { q: `Ngày ${p.d}/${p.m}/${p.y} là bao nhiêu âm?`, a: `Ngày ${l.day} tháng ${l.month}${leap} năm ${e.canChi.year}.` },
          { q: `Ngày ${p.d}/${p.m}/${p.y} có tốt không?`, a: `Là ngày ${e.star.good ? 'hoàng đạo' : 'hắc đạo'}${e.taboos.length ? `, ${e.star.good ? 'nhưng' : 'lại'} phạm ${e.tabooNames.join(', ')} – sách lịch cổ ghi là ngày kỵ` : ''}. Thông tin để tham khảo, mang tính văn hóa.` },
          { q: `Ngày ${p.d}/${p.m}/${p.y} xung tuổi nào?`, a: `Ngày ${e.canChi.day} xung với tuổi ${e.clash.name} theo lục xung (hai chi đối nhau trong 12 con giáp). Người tuổi ${e.clash.name} thường tránh làm việc lớn vào ngày này; đây là quan niệm dân gian để tham khảo.` },
          { q: `Ngày ${p.d}/${p.m}/${p.y} giờ nào là giờ hoàng đạo?`, a: `${hoursVi}.` }
        ]
      };
      break;
    }
    case 'savings': {
      const P = Number(p.p), t = Number(p.t), r = Number(p.r);
      // Trần lãi suất tiền gửi VND kỳ hạn từ 1 đến dưới 6 tháng: 4,75%/năm; quỹ tín dụng nhân dân, tổ chức tài chính vi mô 5,25%/năm.
      // Quyết định 2411/QĐ-NHNN ngày 01/11/2024, Điều 1 khoản 2, hiệu lực 20/11/2024 (thay QĐ 1124/QĐ-NHNN). Cùng số với src/lib/savings.js.
      const CAP = 4.75, CAP_QTDND = 5.25, CAP_DOC = 'Quyết định 2411/QĐ-NHNN';
      const capped = t >= 1 && t < 6 && r > CAP;
      const rate = capped ? CAP : r; // số liệu chính không dùng mức vượt trần
      const once = (P * rate / 100 * t) / 12;
      const terms = Math.floor(12 / t) || 1;
      let bal = P; for (let i = 0; i < Math.max(terms, 1); i++) bal += (bal * rate / 100 * t) / 12;
      const pc = (x) => String(x).replace('.', ',');
      const rTxt = pc(r), capTxt = pc(CAP), qTxt = pc(CAP_QTDND);
      if (capped) {
        const qtdnd = r <= CAP_QTDND;
        const onceR = (P * r / 100 * t) / 12;
        out = {
          h1: `Gửi ${m(P)} kỳ hạn ${t} tháng lãi ${rTxt}%/năm được không? Trần là ${capTxt}%/năm`,
          intro: [
            `Kỳ hạn ${t} tháng chỉ được trả lãi tối đa <b>${capTxt}%/năm</b> ở ngân hàng (${CAP_DOC}, áp dụng từ 20/11/2024), nên mức ${rTxt}%/năm ${qtdnd ? `chỉ có ở quỹ tín dụng nhân dân hoặc tổ chức tài chính vi mô (trần ${qTxt}%/năm)` : `vượt mọi mức trần, kể cả trần ${qTxt}%/năm của quỹ tín dụng nhân dân`}. Gửi ${m(P)} ở mức trần ${capTxt}%/năm, đến hạn bạn nhận <b>${m(once)}</b> tiền lãi, tổng cộng ${m(P + once)}.`,
            `Tương đương khoảng <b>${m(once / t)}</b> tiền lãi mỗi tháng. Nếu đáo hạn tự gửi lại cả gốc lẫn lãi trong 12 tháng ở mức này, bạn nhận khoảng ${m(bal - P)} (lãi kép).${qtdnd ? ` Gửi ở quỹ tín dụng nhân dân với ${rTxt}%/năm thì tiền lãi cuối kỳ là ${m(onceR)}.` : ''}`,
            `Công thức: tiền gửi × lãi suất năm × số tháng ÷ 12. ${CAP_DOC} chỉ đặt trần cho kỳ hạn dưới 6 tháng; muốn lãi cao hơn ${capTxt}%/năm ở ngân hàng, cần chọn kỳ hạn từ 6 tháng trở lên.`
          ],
          table: [['Tiền gửi', m(P)], ['Kỳ hạn', `${t} tháng`], ['Lãi suất tối đa (ngân hàng)', `${capTxt}%/năm`], ['Tiền lãi cuối kỳ ở mức trần', m(once)], ['Lãi bình quân/tháng', m(once / t)], ...(qtdnd ? [[`Tiền lãi nếu ${rTxt}%/năm (quỹ tín dụng nhân dân)`, m(onceR)]] : [])],
          faq: [
            { q: `${m(P)} gửi ${t} tháng lãi bao nhiêu?`, a: `Tối đa ${m(once)} ở ngân hàng, vì kỳ hạn dưới 6 tháng có trần ${capTxt}%/năm (${CAP_DOC}).` },
            { q: `Kỳ hạn ${t} tháng có được lãi ${rTxt}%/năm không?`, a: qtdnd ? `Ở ngân hàng thì không (trần ${capTxt}%/năm). Quỹ tín dụng nhân dân và tổ chức tài chính vi mô được trả tới ${qTxt}%/năm; với ${rTxt}%/năm, tiền lãi là ${m(onceR)}.` : `Không. Trần cho kỳ hạn từ 1 đến dưới 6 tháng là ${capTxt}%/năm ở ngân hàng và ${qTxt}%/năm ở quỹ tín dụng nhân dân, tổ chức tài chính vi mô (${CAP_DOC}).` }
          ]
        };
        break;
      }
      out = {
        h1: `Gửi ${m(P)} kỳ hạn ${t} tháng, lãi ${rTxt}%/năm được bao nhiêu?`,
        intro: [
          `Gửi tiết kiệm <b>${m(P)}</b> kỳ hạn ${t} tháng với lãi suất ${rTxt}%/năm, đến hạn bạn nhận <b>${m(once)}</b> tiền lãi, tổng cộng ${m(P + once)}.`,
          `Tương đương khoảng <b>${m(once / t)}</b> tiền lãi mỗi tháng. ${t < 12 ? `Nếu đáo hạn tự gửi lại cả gốc lẫn lãi trong 12 tháng, bạn nhận khoảng ${m(bal - P)} (lãi kép).` : ''}`,
          `Công thức: tiền gửi × lãi suất năm × số tháng ÷ 12. Lãi suất thực tế khác nhau giữa các ngân hàng và hình thức gửi online/tại quầy.${t >= 1 && t < 6 ? ` Kỳ hạn từ 1 đến dưới 6 tháng có lãi suất tối đa ${capTxt}%/năm (quỹ tín dụng nhân dân, tổ chức tài chính vi mô: ${qTxt}%/năm) theo ${CAP_DOC}.` : ''}`
        ],
        table: [['Tiền gửi', m(P)], ['Kỳ hạn', `${t} tháng`], ['Lãi suất', `${rTxt}%/năm`], ['Tiền lãi cuối kỳ', m(once)], ['Lãi bình quân/tháng', m(once / t)]],
        faq: [{ q: `${m(P)} gửi ${t} tháng lãi bao nhiêu?`, a: `${m(once)} với lãi suất ${rTxt}%/năm.` }]
      };
      break;
    }
    case 'maternity': {
      const r = maternity({ avg: Number(p.avg) });
      const d = paternity({ avg: Number(p.avg) });
      // Con thứ hai (khi sinh, mẹ đang có 1 con đẻ còn sống): mẹ 7 tháng, bố 10 ngày làm việc.
      // Luật Dân số 113/2025/QH15 Điều 29 k1–k2; NĐ 168/2026/NĐ-CP Điều 2 k1; hiệu lực 01/7/2026.
      // Sinh con thứ hai mà sinh đôi: 7 + 1 = 8 tháng (Bộ Nội vụ trả lời, lsvn.vn 11/9/2026).
      const r2 = maternity({ avg: Number(p.avg), livingChildren: 1 });
      const d2 = paternity({ avg: Number(p.avg), livingChildren: 1 });
      const fl = fatherLumpSum({ children: 1 });
      out = {
        h1: `Lương ${m(p.avg)} sinh con được bao nhiêu tiền thai sản?`,
        intro: [
          `Với mức lương đóng BHXH bình quân <b>${m(p.avg)}</b>/tháng trong 6 tháng trước khi nghỉ, mẹ sinh con đầu (một bé) nhận khoảng <b>${m(r.total)}</b>.`,
          `Gồm: tiền nghỉ ${r.months} tháng ${m(r.leavePay)} (100% lương bình quân mỗi tháng) và trợ cấp một lần ${m(r.lump)} (2 lần mức tham chiếu ${m(BASE_SALARY)}).`,
          `Sinh con thứ hai từ 1/7/2026 (khi sinh, mẹ đang có một con đẻ còn sống): mẹ được nghỉ ${r2.months} tháng, tổng nhận khoảng <b>${m(r2.total)}</b> (Luật Dân số 113/2025/QH15, Nghị định 168/2026/NĐ-CP).`,
          `Nếu người bố có cùng mức lương đóng BHXH: vợ sinh thường con đầu, bố được nghỉ ${d.days} ngày làm việc, nhận khoảng ${m(d.amount)}; vợ sinh con thứ hai, bố được nghỉ ${d2.days} ngày, nhận khoảng ${m(d2.amount)}.`,
          // Luật BHXH 41/2024/QH15 (hiệu lực 01/7/2025): Điều 58 k1 đoạn 2 + k4 (bố nhận trợ cấp một lần khi mẹ không đủ điều kiện);
          // Điều 94 k1 + Điều 95 k1 (BHXH tự nguyện: 2.000.000 đồng mỗi con).
          `Nếu chỉ người bố đóng BHXH bắt buộc (vợ không đóng hoặc không đủ điều kiện) và bố đã đóng đủ 6 tháng trong 12 tháng trước khi vợ sinh, bố được nhận trợ cấp một lần <b>${m(fl.lump)}</b> cho mỗi con (khoản 1 Điều 58 Luật BHXH 2024), cộng tiền những ngày bố nghỉ khi vợ sinh. Người đóng BHXH tự nguyện đủ 6 tháng trong 12 tháng trước khi sinh được trợ cấp thai sản ${m(VOLUNTARY_MATERNITY)} cho mỗi con (Điều 94, 95).`
        ],
        table: [[`Mẹ nghỉ ${r.months} tháng (con đầu)`, m(r.leavePay)], ['Trợ cấp 1 lần', m(r.lump)], ['Tổng mẹ nhận (con đầu)', m(r.total)], [`Tổng mẹ nhận (con thứ hai, nghỉ ${r2.months} tháng)`, m(r2.total)], [`Bố nghỉ ${d.days} ngày (con đầu, sinh thường)`, m(d.amount)], [`Bố nghỉ ${d2.days} ngày (con thứ hai)`, m(d2.amount)], ['Chỉ bố đóng BHXH: trợ cấp 1 lần mỗi con', m(fl.lump)], ['BHXH tự nguyện: trợ cấp mỗi con', m(VOLUNTARY_MATERNITY)]],
        faq: [{ q: 'Điều kiện hưởng thai sản?', a: 'Đóng BHXH bắt buộc đủ 6 tháng trở lên trong 12 tháng trước khi sinh (Luật BHXH 2024).' }, { q: 'Vợ không đóng BHXH, chồng có được nhận tiền thai sản không?', a: `Có. Nếu chồng đã đóng BHXH bắt buộc đủ 6 tháng trong 12 tháng trước khi vợ sinh, chồng được trợ cấp một lần bằng 2 lần mức tham chiếu cho mỗi con (${m(fl.lump)}) theo khoản 1 Điều 58 Luật BHXH 2024, và được nghỉ 5–14 ngày làm việc hưởng trợ cấp khi vợ sinh.` }, { q: 'Sinh con thứ hai được nghỉ mấy tháng?', a: 'Từ 1/7/2026, mẹ được nghỉ 7 tháng, bố được nghỉ 10 ngày làm việc, nếu khi sinh mẹ đang có một con đẻ còn sống (Luật Dân số 113/2025/QH15, Nghị định 168/2026/NĐ-CP).' }, { q: 'Sinh đôi được thêm bao nhiêu?', a: 'Mỗi bé từ bé thứ hai được nghỉ thêm 1 tháng và thêm một khoản trợ cấp 1 lần: sinh đôi lần đầu mẹ nghỉ 7 tháng; sinh con thứ hai mà sinh đôi (đang có một con đẻ còn sống) mẹ nghỉ 8 tháng, theo hướng dẫn của Bộ Nội vụ. Bố được nghỉ 10 ngày, 14 ngày nếu vợ sinh đôi phải mổ.' }]
      };
      break;
    }
    case 'lumpsum': {
      const yrs = Math.max(0, Math.trunc(Number(p.years)) || 0);
      // Số năm "từ 2014" không thể nhiều hơn số năm đã trôi qua kể từ 01/2014, nên phần còn lại phải thuộc giai đoạn
      // trước 2014 (1,5 tháng/năm thay vì 2, khoản 3 Điều 70 Luật BHXH 41/2024/QH15). Cách chia này có lợi nhất cho
      // người đọc nên con số là mức tối đa.
      const sp = splitYearsAt2014(yrs, buildNow);
      const split = sp.yBefore > 0;
      const r = lumpSum({ avg: Number(p.avg), yBefore: sp.yBefore, yAfter: sp.yAfter });
      const mo = String(r.months).replace('.', ',');
      const nowTxt = `${buildNow.getMonth() + 1}/${buildNow.getFullYear()}`;
      // Luật BHXH 41/2024/QH15 Điều 70 k1 điểm a–e (hiệu lực 01/7/2025): the cases for Vietnamese workers; điểm a needs
      // under 15 years paid; điểm đ needs time paid before 01/7/2025 and under 20 years paid; điểm e covers the groups
      // in Điều 2 k1 điểm d, đ, e (armed forces, cơ yếu, dân quân thường trực).
      const SICK = 'đang mắc ung thư, bại liệt, xơ gan mất bù, lao nặng, AIDS; suy giảm khả năng lao động từ 81% trở lên hoặc khuyết tật đặc biệt nặng';
      const FORCES = 'là sĩ quan, quân nhân, công an, người làm công tác cơ yếu, dân quân thường trực khi phục viên, xuất ngũ, thôi việc mà không tiếp tục tham gia BHXH và không đủ điều kiện hưởng lương hưu';
      const who = yrs >= 20
        ? `<b>Đóng đủ 20 năm thì không được rút chỉ vì đã nghỉ việc.</b> Trường hợp nghỉ 12 tháng rồi rút (điểm đ khoản 1 Điều 70 Luật BHXH 2024) chỉ dành cho người chưa đủ 20 năm đóng. Với ${yrs} năm đóng, bạn chỉ được hưởng BHXH một lần khi: ra nước ngoài định cư; ${SICK}; hoặc ${FORCES}. Số tiền ở trên chỉ áp dụng cho các trường hợp này.`
        : yrs >= 15
          ? `<b>Không phải ai cũng được rút.</b> Với ${yrs} năm đóng, theo khoản 1 Điều 70 bạn được hưởng BHXH một lần khi: ra nước ngoài định cư; ${SICK}; <b>có thời gian đóng trước 1/7/2025</b> và sau 12 tháng không đóng BHXH bắt buộc lẫn tự nguyện (vì chưa đủ 20 năm đóng); hoặc ${FORCES}. Trường hợp “đủ tuổi nghỉ hưu mà chưa đủ 15 năm đóng” không áp dụng vì bạn đã đủ 15 năm.`
          : `<b>Không phải ai cũng được rút.</b> Theo khoản 1 Điều 70, người lao động được hưởng BHXH một lần khi: đủ tuổi nghỉ hưu mà chưa đủ 15 năm đóng; ra nước ngoài định cư; ${SICK}; <b>có thời gian đóng trước 1/7/2025</b>, sau 12 tháng không đóng BHXH bắt buộc lẫn tự nguyện và chưa đủ 20 năm đóng; hoặc ${FORCES}. Nếu bạn bắt đầu đóng từ 1/7/2025, nghỉ việc 12 tháng không đủ để rút.`;
      // Điều 64 k1 + Điều 66 k1: đủ 15 năm đóng và đủ tuổi nghỉ hưu thì có lương hưu; tỷ lệ theo pensionRate().
      const weigh = yrs >= 15
        ? `Cân nhắc trước khi rút: bạn đã đủ 15 năm đóng, nên khi đủ tuổi nghỉ hưu sẽ được lương hưu hằng tháng (với ${yrs} năm đóng: nữ ${pensionRate('f', yrs)}%, nam ${pensionRate('m', yrs)}% lương bình quân, Điều 66 Luật BHXH 2024) và thẻ BHYT. Rút một lần là mất toàn bộ thời gian đóng này.`
        : `Cân nhắc trước khi rút: nếu tiếp tục đóng đủ 15 năm, bạn được hưởng lương hưu hằng tháng và thẻ BHYT khi về hưu.`;
      out = {
        h1: `Đóng BHXH ${p.years} năm, lương ${m(p.avg)} rút 1 lần được bao nhiêu?`,
        intro: [
          split
            ? `Đóng BHXH <b>${yrs} năm</b> với lương bình quân ${m(p.avg)}, mức hưởng BHXH một lần nhiều nhất khoảng <b>${m(r.amount)}</b>, tương đương ${mo} tháng lương. Từ tháng 1/2014 đến tháng ${nowTxt} mới có tối đa ${sp.maxAfter} năm, nên ít nhất ${sp.yBefore} năm thuộc giai đoạn trước 2014 và chỉ được tính 1,5 tháng lương mỗi năm: ${sp.yAfter} × 2 + ${sp.yBefore} × 1,5 = ${mo} tháng. Nếu thời gian đóng trước 2014 của bạn dài hơn, số tiền sẽ thấp hơn.`
            : `Đóng BHXH <b>${p.years} năm</b> (từ năm 2014 trở đi) với lương bình quân ${m(p.avg)}, mức hưởng BHXH một lần ước tính <b>${m(r.amount)}</b>, tương đương ${mo} tháng lương.`,
          `Theo khoản 3 Điều 70 Luật BHXH 2024: mỗi năm đóng từ 2014 được 2 tháng lương bình quân (trước 2014 là 1,5 tháng). Lương bình quân thực tế được điều chỉnh theo hệ số trượt giá nên số tiền nhận có thể cao hơn.`,
          who,
          weigh
        ],
        table: [
          ['Số năm đóng', `${p.years} năm`],
          ...(split ? [['Từ 2014 (2 tháng/năm)', `${sp.yAfter} năm`], ['Trước 2014 (1,5 tháng/năm)', `${sp.yBefore} năm`]] : []),
          ['Lương bình quân', m(p.avg)], ['Số tháng hưởng', `${mo} tháng`], [split ? 'Nhận nhiều nhất' : 'Ước tính nhận', m(r.amount)]
        ],
        faq: [
          { q: `${p.years} năm BHXH rút được bao nhiêu?`, a: split ? `Nhiều nhất khoảng ${mo} tháng lương bình quân (${sp.yAfter} năm từ 2014 và ${sp.yBefore} năm trước 2014); với lương ${m(p.avg)} là ${m(r.amount)}.` : `Khoảng ${mo} tháng lương bình quân; với lương ${m(p.avg)} là ${m(r.amount)}.` },
          ...(yrs >= 20 ? [{ q: `Đóng BHXH ${yrs} năm, nghỉ việc 1 năm có rút một lần được không?`, a: 'Không. Trường hợp nghỉ 12 tháng rồi rút chỉ dành cho người có thời gian đóng trước 1/7/2025 và chưa đủ 20 năm đóng (điểm đ khoản 1 Điều 70 Luật BHXH 2024). Đã đủ 20 năm thì chỉ còn các trường hợp: ra nước ngoài định cư, mắc bệnh nặng theo luật, suy giảm khả năng lao động từ 81%, khuyết tật đặc biệt nặng, hoặc lực lượng vũ trang thôi phục vụ mà không đủ điều kiện hưởng lương hưu.' }] : []),
          { q: 'Bắt đầu đóng BHXH từ 1/7/2025 có rút một lần được không?', a: 'Không, nếu chỉ vì nghỉ việc. Trường hợp nghỉ 12 tháng rồi rút chỉ dành cho người có thời gian đóng trước 1/7/2025 và chưa đủ 20 năm. Các trường hợp khác (đủ tuổi hưu chưa đủ 15 năm, định cư nước ngoài, bệnh nặng theo luật, suy giảm 81%, quân nhân, công an, cơ yếu, dân quân thường trực khi phục viên, xuất ngũ, thôi việc mà không đủ điều kiện hưởng lương hưu) vẫn được rút (khoản 1 Điều 70 Luật BHXH 2024).' },
          { q: 'Đóng chưa đủ 1 năm rút được bao nhiêu?', a: 'Bằng số tiền đã đóng, nhưng không quá 2 tháng lương đóng BHXH bình quân (điểm c khoản 3 Điều 70).' }
        ]
      };
      break;
    }
    case 'convert': {
      const v = Number(p.v);
      const n2 = (x, d = 2) => x.toLocaleString(vi ? 'vi-VN' : 'en-US', { maximumFractionDigits: d });
      let h1, intro, table, faq;
      if (p.kind === 'cm') {
        // Round to 0,1″ before carrying (same rule as feetInches in units.js), so 182,8 cm reads 6′0″, not 5′12″.
        const feetInches = (t) => { const r = Math.round(t * 10) / 10, f = Math.floor(r / 12 + 1e-9); return { ft: f, inch: Math.round((r - f * 12) * 10) / 10 }; };
        const tin = v / 2.54, { ft, inch } = feetInches(tin);
        h1 = vi ? `${v} cm là bao nhiêu feet, inch?` : `${v} cm in feet and inches`;
        intro = [vi ? `<b>${v} cm = ${ft} feet ${n2(inch, 1)} inch</b> (${ft}′${n2(inch, 1)}″), tương đương ${n2(tin, 2)} inch hoặc ${n2(v / 30.48, 3)} feet.` : `<b>${v} cm = ${ft} ft ${n2(inch, 1)} in</b> (${ft}′${n2(inch, 1)}″), or ${n2(tin)} inches / ${n2(v / 30.48, 3)} feet.`,
          vi ? `Cách tính: chia cho 2,54 để ra inch, rồi chia 12 để ra feet; phần dư là inch.` : `Divide by 2.54 to get inches, then by 12 for feet; the remainder is inches.`];
        table = [[-4, -2, 0, 2, 4].map((d) => v + d)].flat().map((c) => { const r = feetInches(c / 2.54); return [`${c} cm`, `${r.ft}′ ${n2(r.inch, 1)}″`]; });
        faq = [{ q: vi ? `Cao ${v} cm là bao nhiêu feet?` : `How tall is ${v} cm in feet?`, a: `${ft}′${n2(inch, 1)}″` }];
      } else if (p.kind === 'kg' || p.kind === 'lb') {
        const kg = p.kind === 'kg' ? v : v * 0.45359237, lb = kg / 0.45359237;
        h1 = p.kind === 'kg' ? `${v} kg to lbs` : `${v} lbs to kg`;
        intro = [p.kind === 'kg' ? `<b>${v} kg = ${n2(lb, 2)} lbs</b> (${Math.floor(lb)} lb ${n2((lb % 1) * 16, 1)} oz).` : `<b>${v} lbs = ${n2(kg, 2)} kg</b>.`, `1 lb is exactly 0.45359237 kg, so 1 kg ≈ 2.2046 lb. Quick mental check: double the kg and add 10%.`];
        table = [-10, -5, 0, 5, 10].map((d) => v + d).map((x) => p.kind === 'kg' ? [`${x} kg`, `${n2(x / 0.45359237)} lbs`] : [`${x} lbs`, `${n2(x * 0.45359237)} kg`]);
        faq = [{ q: p.kind === 'kg' ? `How many pounds is ${v} kg?` : `How many kg is ${v} lbs?`, a: p.kind === 'kg' ? `${n2(lb)} lbs` : `${n2(kg)} kg` }];
      } else {
        const c = (v - 32) * 5 / 9;
        h1 = `${v}°F to °C`;
        intro = [`<b>${v}°F = ${n2(c, 1)}°C</b> (${n2(c + 273.15, 2)} K).`, `Formula: °C = (°F − 32) × 5/9. ${v >= 98 && v <= 104 ? 'Body temperature above 100.4°F (38°C) is generally considered a fever.' : 'Quick estimate: subtract 30, then halve.'}`];
        table = [-10, -5, 0, 5, 10].map((d) => v + d).map((x) => [`${x}°F`, `${n2((x - 32) * 5 / 9, 1)}°C`]);
        faq = [{ q: `What is ${v}°F in Celsius?`, a: `${n2(c, 1)}°C` }];
      }
      out = { h1, intro, table, faq };
      break;
    }
    case 'retireage': {
      // Căn cứ: Điều 169 BLLĐ 45/2019/QH14; NĐ 135/2020/NĐ-CP (Điều 3, 4, Phụ lục I).
      const Y = Math.trunc(Number(p.year));
      const female = p.sex === 'female';
      const who = female ? 'Nữ' : 'Nam';
      const rows = Array.from({ length: 12 }, (_, i) => ({ mo: i + 1, r: retirementAge({ sex: female ? 'female' : 'male', month: i + 1, year: Y }) }));
      if (rows.some((x) => x.r.invalid)) { out = { h1: record.title || record.slug, intro: [record.title || ''], table: [], faq: [] }; break; }
      const age = (r) => `${r.ageYears} tuổi${r.ageMonths ? ` ${r.ageMonths} tháng` : ''}`;
      const when = (r) => `tháng ${r.retireMonth}/${r.retireYear}`;
      const a = rows[0].r, z = rows[11].r;
      const sameAge = rows.every((x) => x.r.ageYears === a.ageYears && x.r.ageMonths === a.ageMonths);
      const years = [...new Set(rows.map((x) => x.r.retireYear))];
      out = {
        h1: `${who} sinh năm ${Y} nghỉ hưu năm nào, bao nhiêu tuổi?`,
        intro: [
          `${who} sinh năm ${Y}, làm việc trong điều kiện bình thường, nghỉ hưu vào <b>năm ${years.join(' hoặc ')}</b>. Sinh tháng 1/${Y}: đủ tuổi nghỉ hưu <b>${age(a)}</b>, nghỉ hưu ${when(a)}; sinh tháng 12/${Y}: <b>${age(z)}</b>, nghỉ hưu ${when(z)}.`,
          sameAge
            ? `Mọi tháng sinh trong năm ${Y} đều có cùng tuổi nghỉ hưu ${age(a)}${(female ? a.ageYears >= 60 : a.ageYears >= 62) ? ' – đây là mức tối đa sau lộ trình tăng tuổi nghỉ hưu' : ''}.`
            : `Năm ${Y} thuộc giai đoạn chuyển tiếp: tuổi nghỉ hưu ${female ? 'nữ tăng 4 tháng' : 'nam tăng 3 tháng'} mỗi năm, nên người sinh cuối năm có thể phải làm thêm vài tháng so với người sinh đầu năm. Xem bảng 12 tháng sinh bên dưới.`,
          `Thời điểm nghỉ hưu là hết ngày cuối cùng của tháng đủ tuổi; lương hưu được hưởng từ ngày 01 của tháng liền kề. Người làm nghề nặng nhọc, độc hại hoặc suy giảm khả năng lao động có thể nghỉ sớm tối đa 5 tuổi. Căn cứ: Điều 169 Bộ luật Lao động 45/2019/QH14, Nghị định 135/2020/NĐ-CP.`
        ],
        table: rows.map((x) => [`Sinh tháng ${x.mo}/${Y}`, `${age(x.r)} – nghỉ hưu ${when(x.r)}, hưởng lương hưu từ 01/${x.r.pensionMonth}/${x.r.pensionYear}`]),
        faq: [
          { q: `${who} sinh năm ${Y} bao nhiêu tuổi được nghỉ hưu?`, a: sameAge ? `${age(a)} (điều kiện lao động bình thường).` : `Từ ${age(a)} (sinh tháng 1) đến ${age(z)} (sinh tháng 12), tùy tháng sinh.` },
          { q: `${who} sinh năm ${Y} nghỉ hưu sớm được không?`, a: 'Được nghỉ sớm tối đa 5 tuổi nếu có đủ 15 năm làm nghề nặng nhọc, độc hại, vùng đặc biệt khó khăn hoặc suy giảm khả năng lao động từ 61% (Điều 5 NĐ 135/2020/NĐ-CP).' }
        ]
      };
      break;
    }
    case 'truocba': {
      // Căn cứ: Điều 8 NĐ 10/2022/NĐ-CP sửa bởi NĐ 175/2025/NĐ-CP; phí biển số: Điều 4, 5 + Biểu mức thu TT 155/2025/TT-BTC (từ 01/01/2026).
      // Giảm lần 2 trở đi cho VNeID mức 2 (mô tô 100%, ô tô ≤ 9 chỗ 50%, tối đa 5 lần lương cơ sở): Điều 1 khoản 1 TT 117/2026/TT-BTC,
      // hiệu lực 15/8/2026 – 28/02/2027; vneidCut() theo ngày build nên câu này tự bỏ khi hết hạn.
      const P = Number(p.price);
      const pr = vnd(P);
      if (p.vehicle === 'car9') {
        const carCutOn = vneidCut({ vehicle: 'car9', first: false, tax: 1 }).rate > 0;
        const c = (rate, region) => registrationFee({ vehicle: 'car9', price: P, first: true, carRate: rate, region });
        const a1 = c(0.1, '1'), a2 = c(0.1, '2'), b1 = c(0.12, '1'), b2 = c(0.12, '2');
        out = {
          h1: `Phí trước bạ ô tô ${pr} là bao nhiêu? (xe ≤ 9 chỗ)`,
          intro: [
            `Ô tô chở người đến 9 chỗ giá tính lệ phí <b>${pr}</b> đăng ký lần đầu: lệ phí trước bạ <b>${m(a1.tax)}</b> ở nơi thu 10%, hoặc <b>${m(b1.tax)}</b> ở nơi thu 12% (như Hải Phòng).`,
            `Cộng phí đăng ký, cấp biển số: tại Hà Nội, TP.HCM (khu vực I) thêm ${m(a1.plate)}, tổng ${m(a1.total)} (mức 10%); tại tỉnh khác (khu vực II) thêm ${m(a2.plate)}, tổng ${m(a2.total)}.`,
            `Giá tính lệ phí là giá trong bảng giá của UBND tỉnh/thành, có thể khác giá bán thực tế. Chưa gồm phí đăng kiểm, bảo hiểm, phí đường bộ. Căn cứ: NĐ 10/2022/NĐ-CP (sửa bởi NĐ 175/2025/NĐ-CP), TT 155/2025/TT-BTC (phí đăng ký, cấp biển số từ 01/01/2026).`
          ],
          table: [
            ['Lệ phí trước bạ 10%', m(a1.tax)], ['Lệ phí trước bạ 12%', m(b1.tax)],
            ['Biển số khu vực I (Hà Nội, TP.HCM)', m(a1.plate)], ['Biển số khu vực II (tỉnh khác)', m(a2.plate)],
            ['Tổng mức 10% – khu vực I', m(a1.total)], ['Tổng mức 10% – khu vực II', m(a2.total)],
            ['Tổng mức 12% – khu vực I', m(b1.total)], ['Tổng mức 12% – khu vực II', m(b2.total)]
          ],
          faq: [
            { q: `Mua ô tô ${pr} đóng trước bạ bao nhiêu?`, a: `${m(a1.tax)} nếu tỉnh thu 10%, ${m(b1.tax)} nếu thu 12% (đăng ký lần đầu, xe ≤ 9 chỗ).` },
            { q: 'Ô tô cũ sang tên đóng trước bạ bao nhiêu?', a: 'Lần thứ 2 trở đi thu 2% trên giá tính lệ phí (đã tính tỷ lệ chất lượng còn lại).' + (carCutOn ? ` Từ 15/8/2026 đến hết 28/02/2027 được giảm 50%, tối đa ${m(VNEID_CUT_MAX)} (5 lần mức lương cơ sở), nếu người mua dùng tài khoản định danh điện tử mức 2 để khai, nộp hồ sơ trực tuyến và người bán đã tích hợp giấy tờ, mã số thuế, thông tin đăng ký xe trên VNeID; mỗi người được giảm 1 lần cho mỗi loại tài sản trong năm (Điều 1 khoản 1 TT 117/2026/TT-BTC).` : '') }
          ]
        };
      } else {
        const r1 = registrationFee({ vehicle: 'moto', price: P, first: true, region: '1' });
        const r2 = registrationFee({ vehicle: 'moto', price: P, first: true, region: '2' });
        const used = registrationFee({ vehicle: 'moto', price: P, first: false, region: '2' });
        out = {
          h1: `Phí trước bạ xe máy ${pr} là bao nhiêu?`,
          intro: [
            `Xe máy giá tính lệ phí <b>${pr}</b> đăng ký lần đầu phải nộp lệ phí trước bạ 2% là <b>${m(r1.tax)}</b>. Cộng phí cấp biển số, tổng cộng <b>${m(r1.total)}</b> tại Hà Nội, TP.HCM hoặc <b>${m(r2.total)}</b> tại tỉnh khác.`,
            `Ở Hà Nội, TP.HCM (khu vực I) phí biển số xe máy phụ thuộc giá xe: ${P <= 15e6 ? 'đến 15 triệu' : P <= 40e6 ? 'trên 15 đến 40 triệu' : 'trên 40 triệu'} thu ${m(r1.plate)}; ở tỉnh khác (khu vực II) mọi mức giá đều thu ${m(r2.plate)}. Nếu mua xe cũ sang tên, lệ phí trước bạ chỉ 1%: ${m(used.tax)}.${used.vneid.rate > 0 ? ` Từ 15/8/2026 đến hết 28/02/2027 khoản này được giảm 100% (tối đa ${m(VNEID_CUT_MAX)}) nếu người mua dùng tài khoản định danh điện tử mức 2 để khai, nộp hồ sơ trực tuyến và người bán đã tích hợp giấy tờ xe trên VNeID (Điều 1 khoản 1 TT 117/2026/TT-BTC).` : ''}`,
            `Căn cứ: Điều 8 NĐ 10/2022/NĐ-CP (sửa bởi NĐ 175/2025/NĐ-CP); phí đăng ký, cấp biển số theo TT 155/2025/TT-BTC (từ 01/01/2026). Giá tính lệ phí theo bảng giá của UBND tỉnh, có thể khác giá mua.`
          ],
          table: [
            ['Giá tính lệ phí', m(P)], ['Lệ phí trước bạ lần đầu (2%)', m(r1.tax)],
            ['Biển số khu vực I (Hà Nội, TP.HCM)', m(r1.plate)], ['Biển số khu vực II (tỉnh khác)', m(r2.plate)],
            ['Tổng khu vực I', m(r1.total)], ['Tổng khu vực II', m(r2.total)], ['Xe cũ sang tên (1%)', m(used.tax)],
            ...(used.vneid.rate > 0 ? [['Xe cũ, đủ điều kiện giảm theo TT 117/2026/TT-BTC (đến 28/02/2027)', m(used.vneid.after)]] : [])
          ],
          faq: [
            { q: `Xe máy ${pr} đóng trước bạ bao nhiêu?`, a: `${m(r1.tax)} (2%, đăng ký lần đầu), chưa gồm phí biển số.` },
            { q: 'Khu vực I gồm những đâu?', a: 'Toàn bộ xã, phường của Hà Nội và TP. Hồ Chí Minh, trừ đặc khu; đặc khu và các tỉnh, thành khác thuộc khu vực II (Điều 4 TT 155/2025/TT-BTC). Khu vực tính theo nơi cư trú hoặc trụ sở của chủ xe.' }
          ]
        };
      }
      break;
    }
    case 'overtime': {
      // Căn cứ: Điều 98, 106, 107 BLLĐ 45/2019/QH14; Điều 57 NĐ 145/2020/NĐ-CP.
      const S = Number(p.salary);
      const w = hourlyWage(S, 26, 8), w22 = hourlyWage(S, 22, 8);
      const kinds = [
        ['Ngày thường', OT_RATES.weekday], ['Ngày nghỉ hằng tuần', OT_RATES.weekend], ['Ngày lễ, Tết', OT_RATES.holiday],
        ['Ban đêm ngày thường', nightRate('weekday')], ['Ban đêm ngày thường (đã làm thêm ban ngày)', nightRate('weekday', true)],
        ['Ban đêm ngày nghỉ hằng tuần', nightRate('weekend')], ['Ban đêm ngày lễ, Tết', nightRate('holiday')]
      ];
      const pct = (r) => Math.round(r * 100) + '%';
      out = {
        h1: `Lương ${fmtNum(S / 1e6)} triệu tăng ca 1 giờ được bao nhiêu?`,
        intro: [
          `Lương <b>${m(S)}</b>/tháng, 26 ngày công, 8 giờ/ngày thì lương 1 giờ là ${m(w)}. Tăng ca ngày thường được ít nhất <b>${m(w * 1.5)}/giờ</b> (150%), ngày nghỉ hằng tuần ${m(w * 2)}/giờ (200%), ngày lễ, Tết ${m(w * 3)}/giờ (300%).`,
          `Nếu công ty tính 22 ngày công (nghỉ thứ Bảy, Chủ nhật), lương giờ là ${m(w22)} và tăng ca ngày thường được ${m(w22 * 1.5)}/giờ. Làm đủ 40 giờ tăng ca ngày thường – mức tối đa 1 tháng theo Điều 107 BLLĐ 2019 – được khoảng ${m(w * 1.5 * 40)} (26 ngày công).`,
          'Căn cứ: Điều 98 BLLĐ 2019 (150% – 200% – 300%; làm việc ban đêm thêm ít nhất 30%; làm thêm ban đêm thêm 20%) và Điều 57 NĐ 145/2020/NĐ-CP. Đây là mức tối thiểu; lương tính làm thêm là lương theo hợp đồng của công việc đang làm.'
        ],
        table: kinds.map(([l, r]) => [`${l} (${pct(r)})`, `${m(w * r)}/giờ`]),
        faq: [
          { q: `Lương ${fmtNum(S / 1e6)} triệu tăng ca 10 giờ được bao nhiêu?`, a: `Khoảng ${m(w * 1.5 * 10)} nếu tăng ca ngày thường (26 ngày công, 8 giờ/ngày); ${m(w * 2 * 10)} nếu làm vào ngày nghỉ hằng tuần.` },
          { q: 'Tăng ca ngày lễ được trả bao nhiêu?', a: `Ít nhất 300% lương giờ, tức ${m(w * 3)}/giờ với mức lương này; người hưởng lương ngày còn được trả thêm lương ngày lễ.` }
        ]
      };
      break;
    }
    case 'pregnancy': {
      // Rụng trứng ≈ 14 ngày trước kỳ kinh kế tiếp (pha hoàng thể ~14 ngày); cửa sổ dễ thụ thai = 5 ngày trước rụng trứng + ngày rụng trứng.
      const C = Math.trunc(Number(p.cycle));
      const ov = C - 14;
      const day = (n) => `ngày thứ ${n}`;
      out = {
        h1: `Chu kỳ ${C} ngày rụng trứng vào ngày nào?`,
        intro: [
          `Với chu kỳ kinh nguyệt <b>${C} ngày</b>, trứng thường rụng vào khoảng <b>${day(ov)}</b> tính từ ngày đầu tiên có kinh (ngày có kinh là ngày thứ 1). Những ngày dễ thụ thai nhất là từ <b>${day(ov - 5)} đến ${day(ov)}</b>, cao nhất ở ${day(ov - 2)} – ${day(ov)}.`,
          `Cách tính: pha sau rụng trứng (pha hoàng thể) thường kéo dài khoảng 14 ngày và ít thay đổi, nên ngày rụng trứng ≈ độ dài chu kỳ − 14 = ${C} − 14 = ${ov}. Tinh trùng sống được tới 5 ngày trong cơ thể người nữ, còn trứng chỉ sống 12–24 giờ sau khi rụng, vì vậy “cửa sổ thụ thai” gồm 5 ngày trước và ngày rụng trứng.`,
          `${C < 24 ? 'Chu kỳ dưới 24 ngày là chu kỳ ngắn; nếu kéo dài hoặc kèm triệu chứng bất thường nên đi khám phụ khoa. ' : C > 35 ? 'Chu kỳ trên 35 ngày là chu kỳ dài; nếu thường xuyên như vậy nên đi khám phụ khoa. ' : ''}Đây là ước tính cho chu kỳ đều. Que thử rụng trứng (LH), theo dõi thân nhiệt hoặc siêu âm nang noãn cho kết quả chính xác hơn. Không dùng cách tính này để tránh thai.`
        ],
        table: [
          ['Ngày bắt đầu có kinh', day(1)],
          ['Bắt đầu cửa sổ dễ thụ thai', day(ov - 5)],
          ['Ngày rụng trứng (ước tính)', day(ov)],
          ['Kỳ kinh tiếp theo', day(C + 1)]
        ],
        faq: [
          { q: `Chu kỳ ${C} ngày thì quan hệ ngày nào dễ có thai?`, a: `Từ ${day(ov - 5)} đến ${day(ov)} của chu kỳ (tính ngày đầu có kinh là ngày 1), dễ nhất là 2 ngày trước rụng trứng và ngày rụng trứng.` },
          { q: 'Làm sao biết chính xác ngày rụng trứng?', a: 'Dùng que thử rụng trứng (đo hormone LH, thường dương tính 24–36 giờ trước rụng trứng), theo dõi thân nhiệt buổi sáng, quan sát dịch nhầy cổ tử cung, hoặc siêu âm nang noãn tại cơ sở y tế.' }
        ]
      };
      break;
    }
    case 'water': {
      // Căn cứ: Hà Nội QĐ 3541/QĐ-UBND (07/7/2023); TP.HCM QĐ 25/2019/QĐ-UBND; VAT thoát nước NQ 204/2025/QH15.
      const X = Number(p.m3);
      const now = new Date();
      const yr = now.getFullYear();
      if (p.region === 'hcm') {
        const N = Math.max(1, Math.trunc(Number(p.people) || 1));
        const r = waterBill({ region: 'hcm', m3: X, people: N, now });
        const t = WATER_REGIONS.hcm.tiers;
        const used = r.rows.filter((x) => x.m3 > 0);
        const dv = drainageVat(now);
        out = {
          h1: `Tiền nước TP.HCM ${N} người dùng ${X} m³ bao nhiêu?`,
          intro: [
            `Hộ ${N} nhân khẩu ở TP.HCM dùng <b>${X} m³</b> nước/tháng trả khoảng <b>${m(r.total)}</b> (năm ${yr}), bình quân ${fmtNum(Math.round(r.total / X))} đ/m³ gồm thuế, phí.`,
            `Định mức của hộ ${N} người: ${4 * N} m³ đầu giá ${fmtNum(t[0].price)} đ, ${4 * N}–${6 * N} m³ giá ${fmtNum(t[1].price)} đ, trên ${6 * N} m³ giá ${fmtNum(t[2].price)} đ (chưa VAT). Tiền nước chưa thuế ${m(r.subtotal)}, cộng VAT 5%, giá dịch vụ thoát nước 30% và VAT thoát nước ${Math.round(dv * 100)}%.`,
            `Bảng giá vùng Sawaco theo QĐ 25/2019/QĐ-UBND; VAT thoát nước 8% áp dụng đến 31/12/2026 (NQ 204/2025/QH15), từ 2027 dự kiến 10%. Số nhân khẩu tính theo sổ định mức đăng ký với công ty cấp nước.`
          ],
          table: used.map((x) => [`Bậc ${x.tier}: ${fmtNum(x.m3)} m³ × ${fmtNum(x.price)} đ`, m(x.amount)]).concat([
            ['VAT nước sạch 5%', m(r.vat)], ['Dịch vụ thoát nước 30%', m(r.drainAmt)], [`VAT thoát nước ${Math.round(dv * 100)}%`, m(r.drainVatAmt)], ['Tổng cộng', m(r.total)]
          ]),
          faq: [
            { q: `${N} người dùng ${X} khối nước hết bao nhiêu tiền ở TP.HCM?`, a: `Khoảng ${m(r.total)} gồm VAT và phí thoát nước (năm ${yr}).` },
            { q: 'Vì sao đăng ký đủ nhân khẩu lại rẻ hơn?', a: `Định mức giá thấp tính theo người (4 m³/người/tháng); mỗi người thêm giúp ${4} m³ được tính giá ${fmtNum(t[0].price)} đ thay vì giá cao hơn.` }
          ]
        };
      } else {
        const r = waterBill({ region: 'hanoi', m3: X, now });
        const used = r.rows.filter((x) => x.m3 > 0);
        out = {
          h1: `Tiền nước Hà Nội ${X} m³ bao nhiêu tiền?`,
          intro: [
            `Dùng <b>${X} m³</b> nước sinh hoạt mỗi tháng ở Hà Nội, hóa đơn khoảng <b>${m(r.total)}</b> (năm ${yr}), gồm tiền nước ${m(r.subtotal)}, VAT 5% ${m(r.vat)} và phí bảo vệ môi trường 10% ${m(r.feeAmt)}.`,
            `Lượng nước này rơi vào <b>bậc ${used.length}</b>: 10 m³ đầu giá 8.500 đ, 10–20 m³: 9.900 đ, 20–30 m³: 16.000 đ, trên 30 m³: 27.000 đ (chưa VAT, tính theo đồng hồ/tháng). ${X > 30 ? 'Phần vượt 30 m³ có giá gấp hơn 3 lần bậc 1.' : ''}`,
            `Căn cứ: QĐ 3541/QĐ-UBND ngày 07/7/2023 của UBND Hà Nội (áp dụng từ 01/01/2024); phí BVMT nước thải theo NĐ 346/2025/NĐ-CP. Hộ nghèo, cận nghèo, hộ chính sách được giá ưu đãi bậc 1.`
          ],
          table: used.map((x) => [`Bậc ${x.tier}: ${fmtNum(x.m3)} m³ × ${fmtNum(x.price)} đ`, m(x.amount)]).concat([
            [`VAT ${Math.round(WATER_VAT * 100)}%`, m(r.vat)], ['Phí BVMT nước thải 10%', m(r.feeAmt)], ['Tổng cộng', m(r.total)]
          ]),
          faq: [
            { q: `${X} khối nước Hà Nội bao nhiêu tiền?`, a: `Khoảng ${m(r.total)} gồm VAT 5% và phí bảo vệ môi trường 10%.` },
            { q: 'Bậc giá nước Hà Nội tính theo người hay theo hộ?', a: 'Theo m³/đồng hồ/tháng; nhà nhiều hộ chung đồng hồ được chia định mức theo số hộ.' }
          ]
        };
      }
      break;
    }
    case 'hkd': {
      // Căn cứ: Luật Thuế TNCN 109/2025/QH15; NĐ 141/2026/NĐ-CP (ngưỡng 1 tỷ); NQ 198/2025/QH15; Luật Thuế GTGT 48/2024/QH15.
      // Giảm 30% TNCN kỳ tính thuế 2026, 2027 (doanh thu ≤ 10 tỷ): Điều 1 NQ 43/2026/QH16 (hiệu lực 24/8/2026),
      // Điều 2 NĐ 398/2026/NĐ-CP (hiệu lực 29/10/2026). Năm tính thuế = năm build (mặc định của hkdTax).
      // Giảm 20% tỷ lệ GTGT khi xuất hóa đơn hàng hóa, dịch vụ thuộc diện giảm: Điều 1 khoản 2 điểm b NĐ 174/2025/NĐ-CP,
      // hiệu lực đến hết 31/12/2026 (Điều 2) → câu này tự biến mất ở bản build từ năm 2027 (vatCutAvailable = false).
      // Hóa đơn điện tử, khai theo quý: khoản 5 Điều 8, Điều 10 NĐ 68/2026/NĐ-CP sửa bởi Điều 1 NĐ 141/2026/NĐ-CP (hiệu lực 01/01/2026).
      const R = Number(p.revenue);
      const r = hkdTax(R, p.sector, 0, { year: buildNow.getFullYear() });
      const s = r.sector;
      const rt = vnd(R);
      const pct = (x) => `${String(+(x * 100).toFixed(2)).replace('.', ',')}%`;
      const cut = r.pitCut > 0;
      const vatAlt = !r.exempt && r.vatCutAvailable ? hkdTax(R, p.sector, 0, { year: r.year, vatCut: true }) : null;
      out = {
        h1: `Thuế hộ kinh doanh doanh thu ${rt}/năm – ${s.vi.toLowerCase()}`,
        intro: [
          `Hộ kinh doanh ngành <b>${s.vi.toLowerCase()}</b> có doanh thu <b>${rt}/năm</b> nộp khoảng <b>${m(r.total)}</b> thuế mỗi năm (≈ ${m(r.monthly)}/tháng) theo phương pháp tỷ lệ trên doanh thu: GTGT ${m(r.vat)} và thuế TNCN ${m(r.pit)}${cut ? ` (đã giảm ${pct(r.cutRate)} từ ${m(r.pitBefore)})` : ''}.`,
          `GTGT = ${rt} × ${pct(s.vat)}; TNCN = (doanh thu − ${vnd(HKD_THRESHOLD)} ngưỡng không chịu thuế) × ${pct(s.pit)}.${cut ? ` Năm ${r.year} số TNCN này được giảm ${pct(r.cutRate)} vì doanh thu không quá 10 tỷ đồng (Điều 1 NQ 43/2026/QH16, Điều 2 NĐ 398/2026/NĐ-CP); với hộ kinh doanh, NQ 43/2026/QH16 chỉ giảm thuế TNCN, không giảm thuế GTGT.` : ''} Từ năm 2026 bỏ thuế khoán và lệ phí môn bài. ${r.mode === 'choice' ? `Doanh thu đến 3 tỷ được chọn cách tính theo thu nhập (15% × (doanh thu − chi phí)) nếu có đủ hóa đơn chi phí; cách đó chỉ lợi hơn khi chi phí lớn hơn ${m(Math.max(0, R - r.rateAmt / 0.15))}.` : ''}`,
          ...(vatAlt ? [`Số GTGT trên tính theo tỷ lệ gốc. Năm ${r.year}, nếu hàng hóa, dịch vụ thuộc diện giảm thuế GTGT (đang chịu thuế suất 10%, không thuộc nhóm loại trừ) và có xuất hóa đơn thì tỷ lệ GTGT được giảm 20%, còn ${pct(vatAlt.vatRate)}: GTGT ${m(vatAlt.vat)}, tổng thuế ${m(vatAlt.total)} (Điều 1 NĐ 174/2025/NĐ-CP, áp dụng đến hết 31/12/2026).`] : []),
          `Căn cứ: Luật Thuế TNCN 109/2025/QH15, NĐ 141/2026/NĐ-CP (ngưỡng 1 tỷ đồng), NQ 198/2025/QH15, Luật Thuế GTGT 48/2024/QH15${cut ? ', NQ 43/2026/QH16 và NĐ 398/2026/NĐ-CP (giảm 30% TNCN năm 2026, 2027)' : ''}. Số liệu ước tính, chưa gồm thuế tiêu thụ đặc biệt, tài nguyên (nếu có).`
        ],
        table: [
          ['Doanh thu năm', m(R)], ['Ngành nghề', s.vi], [`Thuế GTGT (${pct(s.vat)})`, m(r.vat)],
          ...(cut
            ? [[`Thuế TNCN trước giảm (${pct(s.pit)} phần vượt 1 tỷ)`, m(r.pitBefore)], [`Giảm ${pct(r.cutRate)} TNCN năm ${r.year} (NQ 43/2026/QH16)`, `−${m(r.pitCut)}`], ['Thuế TNCN phải nộp', m(r.pit)]]
            : [[`Thuế TNCN (${pct(s.pit)} phần vượt 1 tỷ)`, m(r.pit)]]),
          ['Tổng thuế/năm', m(r.total)], ['Bình quân/tháng', m(r.monthly)]
        ],
        faq: [
          { q: `Doanh thu ${rt} nộp thuế bao nhiêu?`, a: `Khoảng ${m(r.total)}/năm với ngành ${s.vi.toLowerCase()} (phương pháp tỷ lệ${cut ? `, đã trừ giảm ${pct(r.cutRate)} TNCN năm ${r.year}` : ''}).` },
          ...(cut ? [{ q: 'Hộ kinh doanh có được giảm 30% thuế TNCN không?', a: 'Có, nếu doanh thu năm không quá 10 tỷ đồng: giảm 30% số thuế TNCN phải nộp của năm 2026 và 2027, không phân biệt phương pháp tính (NQ 43/2026/QH16; NĐ 398/2026/NĐ-CP). Kê khai theo Mẫu số 01; nếu cả năm vượt 10 tỷ phải nộp lại số đã giảm.' }] : []),
          ...(!r.exempt && !s.rent && R <= 50_000_000_000 ? [{ q: `Doanh thu ${rt} có phải dùng hóa đơn điện tử và khai thuế theo quý không?`, a: 'Có. Doanh thu năm trên 1 tỷ đồng phải dùng hóa đơn điện tử có mã của cơ quan thuế hoặc hóa đơn khởi tạo từ máy tính tiền, và khai, nộp thuế GTGT, TNCN theo quý bằng tờ khai 01/CNKD; hạn là ngày cuối cùng của tháng đầu quý sau (khoản 5 Điều 8, Điều 10 NĐ 68/2026/NĐ-CP, sửa bởi NĐ 141/2026/NĐ-CP).' }] : []),
          { q: 'Doanh thu bao nhiêu thì không phải nộp thuế?', a: 'Từ 1 tỷ đồng/năm trở xuống không phải nộp GTGT và TNCN (NĐ 141/2026/NĐ-CP, từ 01/01/2026).' }
        ]
      };
      break;
    }
    case 'severance': {
      // Căn cứ: BLLĐ 45/2019/QH14 Điều 46, 47; NĐ 145/2020/NĐ-CP Điều 8;
      // Luật Việc làm 74/2025/QH15 Điều 38, 39 (từ 01/01/2026). Khoản 1 Điều 39: trần = 5 × lương tối thiểu vùng
      // "được áp dụng tại tháng cuối cùng đóng bảo hiểm thất nghiệp". Trang tĩnh không tự đổi theo ngày nên ghi rõ kỳ:
      // số chính theo kỳ mới nhất trong tax-vn.json (NĐ 399/2026/NĐ-CP, khoản 1 Điều 3, từ 01/01/2027),
      // kèm số của kỳ trước (NĐ 293/2025/NĐ-CP, 01/2026 – 12/2026) khi khác.
      const tr = (v) => `${String(+(v / 1e6).toFixed(2)).replace('.', ',')} triệu`;
      const P = MIN_WAGE_PERIODS[MIN_WAGE_PERIODS.length - 1];
      const PREV = MIN_WAGE_PERIODS.length > 1 ? MIN_WAGE_PERIODS[MIN_WAGE_PERIODS.length - 2] : null;
      const span = (q) => periodRange(q, 'vi');
      const srcOf = (q) => escapeHtml(q.source);
      const basis = `Căn cứ: Điều 46, 47 Bộ luật Lao động 2019; Điều 8 NĐ 145/2020/NĐ-CP; Điều 38, 39 Luật Việc làm 74/2025/QH15; lương tối thiểu vùng theo ${srcOf(P)} (tháng cuối cùng đóng BHTN ${span(P)})${PREV ? `, ${srcOf(PREV)} (${span(PREV)})` : ''}.`;
      if (p.kind === 'ui') {
        const S = Number(p.salary);
        if (!Number.isFinite(S) || S <= 0) { out = { h1: record.title || record.slug, intro: [record.title || ''], table: [], faq: [] }; break; }
        const RN = ['I', 'II', 'III', 'IV'];
        const reg = [1, 2, 3, 4].map((r) => unemployment(S, 36, r, P.from));
        const regPrev = PREV ? [1, 2, 3, 4].map((r) => unemployment(S, 36, r, PREV.from)) : null;
        const differs = !!regPrev && regPrev.some((x, i) => x.monthly !== reg[i].monthly);
        const rows = Array.from({ length: 12 }, (_, i) => ({ y: i + 1, u: unemployment(S, (i + 1) * 12, 1, P.from) }));
        const capped = reg[0].capped;
        out = {
          h1: `Trợ cấp thất nghiệp lương ${tr(S)} được bao nhiêu?`,
          intro: [
            `Lương đóng bảo hiểm thất nghiệp bình quân 6 tháng cuối <b>${tr(S)}</b>, tháng cuối cùng đóng BHTN ${span(P)}: trợ cấp thất nghiệp <b>${m(reg[0].monthly)}/tháng</b> (vùng I)${capped ? `, đã bị giới hạn ở mức trần 5 lần lương tối thiểu vùng theo ${srcOf(P)} (60% lương là ${m(0.6 * S)})` : ` (60% mức lương)`}.`,
            `Đóng đủ 12–36 tháng được hưởng 3 tháng, tổng <b>${m(rows[0].u.total)}</b>; sau đó cứ thêm đủ 12 tháng được thêm 1 tháng, tối đa 12 tháng (đóng từ 144 tháng): tổng tối đa <b>${m(rows[11].u.total)}</b>. ${reg.some((x) => x.capped) ? `Ở vùng có lương tối thiểu thấp, mức trần nhỏ hơn: vùng II ${m(reg[1].monthly)}, vùng III ${m(reg[2].monthly)}, vùng IV ${m(reg[3].monthly)}/tháng.` : ''}`,
            ...(differs ? [`Nếu tháng cuối cùng đóng BHTN trong khoảng ${span(PREV)}, trần tính theo lương tối thiểu vùng của ${srcOf(PREV)} nên mức hưởng/tháng là: vùng I ${m(regPrev[0].monthly)}, vùng II ${m(regPrev[1].monthly)}, vùng III ${m(regPrev[2].monthly)}, vùng IV ${m(regPrev[3].monthly)}.`] : []),
            `Điều kiện: đã đóng BHTN từ đủ 12 tháng trong 24 tháng trước khi nghỉ việc, và không thuộc trường hợp người lao động đơn phương chấm dứt hợp đồng trái pháp luật hoặc nghỉ khi đủ điều kiện hưởng lương hưu (điểm a khoản 1 Điều 38 Luật Việc làm 74/2025/QH15). ${basis}`
          ],
          table: [1, 2, 3, 4].map((r, i) => [`Mức hưởng/tháng – vùng ${RN[i]}, tháng cuối đóng BHTN ${span(P)} (trần ${m(reg[i].cap)})`, m(reg[i].monthly)]).concat(
            differs ? regPrev.map((u, i) => [`Mức hưởng/tháng – vùng ${RN[i]}, tháng cuối đóng BHTN ${span(PREV)} (trần ${m(u.cap)})`, m(u.monthly)]) : [],
            rows.map(({ y, u }) => [`Đóng ${y} năm (${y * 12} tháng) – vùng I`, `${u.duration} tháng × ${m(u.monthly)} = ${m(u.total)}`])
          ),
          faq: [
            { q: `Lương ${tr(S)} thất nghiệp được bao nhiêu một tháng?`, a: `${m(reg[0].monthly)}/tháng ở vùng I${capped ? ' (mức trần)' : ''}; vùng IV ${m(reg[3].monthly)} (tháng cuối cùng đóng BHTN ${span(P)}).${differs ? ` Nếu tháng cuối cùng đóng BHTN ${span(PREV)}: vùng I ${m(regPrev[0].monthly)}, vùng IV ${m(regPrev[3].monthly)}.` : ''}` },
            { q: 'Đóng bao lâu thì được hưởng 12 tháng trợ cấp thất nghiệp?', a: 'Từ đủ 144 tháng (12 năm) đóng BHTN trở lên; 12–36 tháng được 3 tháng, mỗi 12 tháng thêm được thêm 1 tháng.' }
          ]
        };
        break;
      }
      const N = Math.trunc(Number(p.years));
      if (!(N >= 1 && N <= 60)) { out = { h1: record.title || record.slug, intro: [record.title || ''], table: [], faq: [] }; break; }
      const mo = N * 12;
      const SAL = [7e6, 10e6, 15e6, 20e6, 30e6];
      const s10 = severance(10e6, mo), j10 = jobLoss(10e6, mo), u10 = unemployment(10e6, mo, 1, P.from);
      out = {
        h1: `Làm ${N} năm nghỉ việc được bao nhiêu tiền trợ cấp?`,
        intro: [
          `Làm việc ${N} năm (${mo} tháng), lương bình quân 10 triệu, <b>chưa từng đóng bảo hiểm thất nghiệp</b>: trợ cấp thôi việc = 1/2 tháng lương × ${N} năm = <b>${m(s10.amount)}</b>; nếu bị mất việc do tái cơ cấu, thay đổi công nghệ thì trợ cấp mất việc là <b>${m(j10.amount)}</b> (1 tháng lương mỗi năm, ít nhất 2 tháng).`,
          `Lưu ý: thời gian <b>đã đóng BHTN không được tính</b> trợ cấp thôi việc – thay vào đó được hưởng trợ cấp thất nghiệp. Nếu cả ${N} năm đều đã đóng BHTN với lương 10 triệu, trợ cấp thôi việc bằng 0 nhưng được trợ cấp thất nghiệp ${u10.duration} tháng × ${m(u10.monthly)} = <b>${m(u10.total)}</b>.`,
          `Bảng dưới so sánh hai trường hợp theo các mức lương (trợ cấp thất nghiệp tính ở vùng I, 60% lương, trần 5 lần lương tối thiểu vùng${SAL.some((S) => [P, PREV].some((q) => q && unemployment(S, mo, 1, q.from).capped)) ? `; tháng cuối cùng đóng BHTN ${span(P)}` : '; các mức lương này chưa chạm trần nên kết quả không đổi theo kỳ lương tối thiểu vùng'}). ${basis}`
        ],
        table: SAL.map((S) => {
          const sv = severance(S, mo), u = unemployment(S, mo, 1, P.from);
          return [`Lương ${tr(S)}`, `Chưa đóng BHTN: thôi việc ${m(sv.amount)} | Đã đóng BHTN cả ${N} năm: thất nghiệp ${u.duration} tháng × ${m(u.monthly)} = ${m(u.total)}`];
        }),
        faq: [
          { q: `Làm ${N} năm đã đóng bảo hiểm thất nghiệp có được trợ cấp thôi việc không?`, a: `Không cho phần thời gian đã đóng BHTN (Điều 46 BLLĐ 2019); bù lại được trợ cấp thất nghiệp ${u10.duration} tháng nếu đủ điều kiện.` },
          { q: 'Tiền lương tính trợ cấp thôi việc là lương nào?', a: 'Tiền lương bình quân theo hợp đồng của 6 tháng liền kề trước khi nghỉ việc (Điều 8 NĐ 145/2020/NĐ-CP).' }
        ]
      };
      break;
    }
    case 'diemtb': {
      // Căn cứ: TT 22/2021/TT-BGDĐT Điều 5 k3 (làm tròn 1 chữ số), Điều 6 k2 (số ĐĐGtx), Điều 9 k1, k2, k3.
      const basis = 'Căn cứ: Điều 5, 6, 9 Thông tư 22/2021/TT-BGDĐT (đánh giá học sinh THCS, THPT).';
      const fmt1 = (v) => String(v).replace('.', ',');
      if (p.kind === 'target') {
        const X = Number(p.target);
        if (!(X > 0 && X <= 10)) { out = { h1: record.title || record.slug, intro: [record.title || ''], table: [], faq: [] }; break; }
        // Điểm cuối kỳ nhỏ nhất (bước 0,1) để ĐTB học kỳ (đã làm tròn) ≥ X; null nếu kể cả 10 cũng không đủ.
        // Cùng hàm với công cụ nhúng (GradeAvgTool) để số trên trang và trong công cụ khớp nhau.
        const need = (n, t) => minFinalFor(n, t, X);
        const combos = [];
        for (const n of [2, 3, 4]) for (const t of [6, 7, 8]) combos.push({ n, t, r: need(n, t) });
        const show = (c) => (c.r ? (c.r.ck === 0 ? 'đã đạt (kể cả 0 điểm)' : `${fmt1(c.r.ck)} điểm (ĐTB ${fmt1(c.r.avg)})`) : 'không thể đạt, kể cả 10 điểm');
        const ex = combos.find((c) => c.n === 3 && c.t === 7);
        const hard = combos.filter((c) => !c.r).length;
        out = {
          h1: `Cần bao nhiêu điểm cuối kỳ để được ${fmt1(X)}?`,
          intro: [
            `Môn có 3 điểm thường xuyên (TX) trung bình 7 và giữa kỳ 7: muốn điểm trung bình học kỳ đạt <b>${fmt1(X)}</b> cần thi cuối kỳ <b>${show(ex)}</b>. Công thức (TT 22): ĐTB học kỳ = (tổng điểm TX + 2 × giữa kỳ + 3 × cuối kỳ) / (số cột TX + 5), làm tròn 1 chữ số.`,
            `Bảng dưới tính sẵn 9 trường hợp: 2, 3 hoặc 4 cột TX (môn 35 tiết, đến 70 tiết, trên 70 tiết/năm), điểm TX trung bình và giữa kỳ cùng bằng 6, 7 hoặc 8. ${hard ? `Có ${hard} trường hợp không thể đạt ${fmt1(X)} dù cuối kỳ được 10.` : ''} Điểm cuối kỳ có hệ số 3 nên mỗi 0,1 điểm thi kéo ĐTB lên nhiều nhất.`,
            basis
          ],
          table: combos.map((c) => [`${c.n} cột TX, TX = giữa kỳ = ${c.t}`, show(c)]),
          faq: [
            { q: `TX 7, giữa kỳ 7 thì cuối kỳ bao nhiêu để được ${fmt1(X)}?`, a: `Với 3 cột TX: ${show(ex)}. Với 2 cột: ${show(combos.find((c) => c.n === 2 && c.t === 7))}; 4 cột: ${show(combos.find((c) => c.n === 4 && c.t === 7))}.` },
            { q: 'Điểm trung bình môn làm tròn thế nào?', a: 'Làm tròn đến 1 chữ số thập phân (Điều 5 TT 22/2021), ví dụ 6,45 thành 6,5; 6,44 thành 6,4.' },
            { q: 'Điểm thường xuyên, giữa kỳ của tôi khác ví dụ thì tính thế nào?', a: `Nhập các điểm thường xuyên và điểm giữa kỳ của bạn vào công cụ bên dưới (mục "Cần bao nhiêu?"), công cụ cho ra điểm cuối kỳ tối thiểu để đạt ${fmt1(X)} theo đúng công thức trên. Chọn "ĐTB học kỳ II cần đạt" nếu muốn biết học kỳ II cần bao nhiêu để điểm cả năm đạt ${fmt1(X)}.` }
          ]
        };
        break;
      }
      const LV = { tot: 3, kha: 2, dat: 1 }[p.level];
      if (!LV) { out = { h1: record.title || record.slug, intro: [record.title || ''], table: [], faq: [] }; break; }
      const name = LEVELS[LV].vi;
      const crit = {
        3: 'tất cả môn đánh giá bằng nhận xét đều Đạt; tất cả môn tính điểm có ĐTB từ 6,5 trở lên, trong đó ít nhất 6 môn từ 8,0 trở lên',
        2: 'tất cả môn đánh giá bằng nhận xét đều Đạt; tất cả môn tính điểm có ĐTB từ 5,0 trở lên, trong đó ít nhất 6 môn từ 6,5 trở lên',
        1: 'có nhiều nhất 1 môn nhận xét Chưa đạt; ít nhất 6 môn tính điểm có ĐTB từ 5,0 trở lên; không có môn nào dưới 3,5'
      }[LV];
      const ok9 = GRADE_LEVEL_EXAMPLES[LV];
      const miss = ok9.slice(); miss[8] = { 3: 6.4, 2: 4.9, 1: 3.4 }[LV];
      const adj = ok9.slice(); adj[8] = { 3: 3.0, 2: 3.0, 1: 2.0 }[LV];
      const lv = (r) => (r.level == null ? '–' : LEVELS[r.level].vi);
      const cases = [
        { label: `Đủ điều kiện ${name}`, s: ok9, r: classify(ok9) },
        { label: `Thiếu 1 môn (môn thứ 9 = ${fmt1(miss[8])})`, s: miss, r: classify(miss) },
        { label: `1 môn rất thấp (môn thứ 9 = ${fmt1(adj[8])})`, s: adj, r: classify(adj) }
      ];
      const desc = (c) => `${c.s.map(fmt1).join('; ')} → ${lv(c.r)}${c.r.adjusted ? ` (mức gốc ${LEVELS[c.r.base].vi}, được nâng 1 bậc theo Điều 9 k3)` : ''}`;
      out = {
        h1: `Học lực ${name} cần điều kiện gì?`,
        intro: [
          `Theo Thông tư 22/2021, kết quả học tập mức <b>${name}</b> khi: ${crit}. Ví dụ 9 môn tính điểm ${ok9.map(fmt1).join('; ')} được xếp <b>${lv(cases[0].r)}</b>.`,
          `Chỉ cần môn thứ 9 xuống ${fmt1(miss[8])} là xếp <b>${lv(cases[1].r)}</b>. Nếu chỉ vì đúng 1 môn mà bị hạ từ 2 bậc trở lên, học sinh được điều chỉnh lên 1 bậc (Điều 9 k3): ví dụ môn thứ 9 chỉ ${fmt1(adj[8])} thì kết quả là <b>${lv(cases[2].r)}</b>${cases[2].r.adjusted ? ` thay vì ${LEVELS[cases[2].r.base].vi}` : ''}.`,
          `Mức đánh giá áp dụng cho học kỳ (theo ĐTB học kỳ) và cả năm (theo ĐTB cả năm). ${basis}`
        ],
        table: cases.map((c) => [c.label, desc(c)]),
        faq: [
          { q: `Có 1 môn dưới ${LV === 3 ? '6,5' : LV === 2 ? '5,0' : '3,5'} có được ${name} không?`, a: `Không đạt mức ${name} theo Điều 9 k2; nhưng nếu chỉ vì môn đó mà bị hạ từ 2 bậc trở lên thì được điều chỉnh lên 1 bậc.` },
          // Điều 15 k1 (danh hiệu), Điều 12 k1 (lên lớp) TT 22/2021; Điều 14 theo Điều 19 TT 89/2026/TT-BGDĐT (hiệu lực 01/12/2026).
          LV === 3
            ? { q: 'Học lực Tốt có phải là Học sinh Giỏi không?', a: 'Chưa chắc. Danh hiệu Học sinh Giỏi cuối năm cần cả kết quả học tập cả năm mức Tốt và kết quả rèn luyện cả năm mức Tốt; Học sinh Xuất sắc cần thêm ít nhất 6 môn tính điểm có điểm trung bình cả năm từ 9,0 trở lên (khoản 1 Điều 15 TT 22/2021).' }
            : LV === 2
              ? { q: 'Học lực Khá có được danh hiệu cuối năm không?', a: 'Điều 15 TT 22/2021 chỉ quy định hai danh hiệu cuối năm là Học sinh Xuất sắc và Học sinh Giỏi, đều cần học tập và rèn luyện cả năm mức Tốt. Ngoài ra hiệu trưởng có thể khen học sinh có thành tích đột xuất trong rèn luyện và học tập.' }
              : { q: 'Học lực Chưa đạt thì có phải ở lại lớp không?', a: 'Chưa hẳn. Nếu rèn luyện cả năm từ mức Đạt, học sinh được kiểm tra, đánh giá lại trong kỳ nghỉ hè các môn có điểm trung bình cả năm dưới 5,0 và môn nhận xét Chưa đạt; kết quả đánh giá lại thay cho kết quả cả năm của môn đó để xét lên lớp (Điều 14, theo TT 89/2026/TT-BGDĐT hiệu lực 01/12/2026). Lên lớp cần học tập và rèn luyện cả năm từ mức Đạt và nghỉ không quá 45 buổi (Điều 12).' },
          { q: 'Tiểu học có xếp học lực theo điểm trung bình không?', a: 'Không. Tiểu học đánh giá theo TT 27/2020/TT-BGDĐT, không tính điểm trung bình; TT 22/2021 áp dụng cho THCS, THPT.' }
        ]
      };
      break;
    }
    case 'address': {
      // Data: src/data/admin-units-2025.json (sapnhap.bando.com.vn + GSO via vietnamadminunits, MIT); every string is escaped.
      const code = Number(p.province);
      const prov = ADMIN_INDEX.provinces.find((x) => x.code === code);
      if (!prov) throw new Error(`address record: unknown province ${p.province}`);
      const rows = provinceWards(ADMIN_INDEX, code);
      const typeCount = (t) => rows.filter((w) => w.name.startsWith(t)).length;
      const nP = typeCount('Phường'), nX = typeCount('Xã'), nD = typeCount('Đặc khu');
      const olds = [...new Set(rows.flatMap((w) => w.groups.map((g) => g.oldProvince)))];
      const oldCount = ADMIN_INDEX.old.filter((o) => !o.wholeDistrict && o.to.some((w) => w.province.code === code)).length;
      const merged = olds.length > 1;
      const shortOld = (s) => s.replace(/^(Tỉnh|Thành phố) /, '');
      const kinds = [nP && `${nP} phường`, nX && `${nX} xã`, nD && `${nD} đặc khu`].filter(Boolean).join(', ');
      const ex = rows.find((w) => w.groups.length === 1 && w.groups[0].wards.length > 1) || rows[0];
      const exOld = ex.groups[0].wards[0].name;
      const e = escapeHtml;
      out = {
        h1: `Danh sách ${rows.length} phường, xã mới ${prov.short} sau sáp nhập (từ 1/7/2025)`,
        description: cutDesc(`${prov.name} có ${rows.length} đơn vị cấp xã từ 1/7/2025 (${kinds}), hình thành từ ${fmtNum(oldCount)} xã, phường cũ. Tra phường cũ của bạn nay là phường nào.`),
        intro: [
          `Từ ngày 1/7/2025, <b>${e(prov.name)}</b> có <b>${rows.length} đơn vị hành chính cấp xã</b>: ${e(kinds)}. ${merged ? `Tỉnh, thành mới được hợp từ ${e(olds.map(shortOld).join(', '))}; tổng cộng` : 'Tổng cộng'} ${fmtNum(oldCount)} xã, phường, thị trấn cũ đã được sắp xếp lại và cấp huyện (quận, huyện, thị xã) không còn.`,
          `Bảng dưới liệt kê từng phường, xã mới và các đơn vị cũ hợp thành, nhóm theo quận, huyện cũ. Ghi chú <i>(một phần)</i> nghĩa là xã, phường cũ bị chia cho nhiều đơn vị mới, cần xem số nhà, thôn, tổ dân phố để biết thuộc bên nào.`,
          `Địa chỉ mới chỉ còn 3 cấp: số nhà, đường, ${e(ex.name.toLowerCase().startsWith('xã') ? 'xã' : 'phường')} mới, tỉnh/thành. Ví dụ nhà ở ${e(exOld)} cũ nay ghi: <i>số nhà, tên đường, ${e(ex.name)}, ${e(prov.name)}</i>. Gõ tên phường, xã cũ vào ô tra cứu bên dưới để chép địa chỉ mới.`,
          `Nguồn: sapnhap.bando.com.vn và danh mục hành chính của Tổng cục Thống kê (thu thập 07–08/2025), tổng hợp bởi dự án mở vietnamadminunits (giấy phép MIT). Khi làm hồ sơ chính thức, hãy đối chiếu nghị quyết của Ủy ban Thường vụ Quốc hội về sắp xếp đơn vị hành chính cấp xã của ${e(prov.short)}.`
        ],
        table: rows.map((w) => [
          w.name,
          w.groups.map((g) => `${g.district}${merged && g.oldProvince !== prov.name ? ` (${shortOld(g.oldProvince)} cũ)` : ''}: ${g.wards.map((x) => (x.wholeDistrict ? 'toàn bộ huyện (không có cấp xã)' : `${x.name}${x.partial ? ' (một phần)' : ''}`)).join(', ')}`).join('; ')
        ]),
        faq: [
          { q: `${prov.short} có bao nhiêu phường, xã sau sáp nhập?`, a: `${rows.length} đơn vị cấp xã gồm ${kinds}, áp dụng từ ngày 1/7/2025.` },
          { q: `${ex.name} (${prov.short}) gồm những xã, phường cũ nào?`, a: `${ex.groups.map((g) => `${g.wards.map((x) => x.name + (x.partial ? ' (một phần)' : '')).join(', ')} thuộc ${g.district}`).join('; ')}.` },
          ...(merged ? [{ q: `Những tỉnh, thành nào sáp nhập vào ${prov.short}?`, a: `${olds.map(shortOld).join(', ')}; tên gọi và trụ sở chính quyền mới là ${prov.name}.` }] : [])
        ]
      };
      break;
    }
    default:
      out = { h1: record.title || record.slug, intro: [record.description || ''], table: [], faq: [] };
  }

  return {
    ...out,
    title: record.title || out.h1,
    description: record.description || out.description || cutDesc(out.intro.join(' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())
  };
}

