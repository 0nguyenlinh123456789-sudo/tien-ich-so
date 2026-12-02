// "Thay đổi gì cho bạn" notes for /van-ban-moi (audit home-10).
// src/data/legal-updates.json is written by a bot (scripts/legal-watch.mjs) and carries no summary, so the
// one-line explanation is built here. To keep the page and the calculators from disagreeing, each note is
// generated from the figures the calculators already use (tax-vn.json, hkd.js); a document the site has not
// worked into a tool gets no invented summary, only the list of tools in its topic and a "chưa đối chiếu" tag.
import { TAX_CONFIG as TAX, MIN_WAGE_PERIODS, employerTnldRate, TNLD_SPECIAL_NOTE } from './salary.js';
import { PIT_CUT, PIT_CUT_MAX_REVENUE } from './hkd.js';

// NĐ 424/2026/NĐ-CP ngày 27/11/2026 – mức đóng BHXH bắt buộc vào Quỹ bảo hiểm tai nạn lao động, bệnh nghề nghiệp.
// - Khoản 1 Điều 8: hiệu lực từ 01/02/2027; khoản 2 Điều 8: NĐ 58/2020/NĐ-CP hết hiệu lực.
// - Khoản 1 Điều 3: người sử dụng lao động đóng a) 0,3% quỹ tiền lương làm căn cứ đóng BHXH từ ngày nghị định
//   có hiệu lực đến hết 31/12/2027; b) 0,5% từ 01/01/2028; c), d) mức 0% trong 12 tháng cho doanh nghiệp mới thành lập
//   từ hợp tác xã hoặc chuyển đổi từ hộ kinh doanh có 01–10 người lao động (thành lập/chuyển đổi đến hết 31/12/2030);
//   người giúp việc gia đình không thuộc diện đóng theo khoản này → câu TNLD_SPECIAL_NOTE trong salary.js.
// Bản gốc đã đọc (bản ký số, trang 2 và 4):
// https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/424_2026_ndcp_27112026-signed.signed.pdf
export const ND424_TNLD = { code: '424/2026/NĐ-CP', from: '2027-02-01', rate: 0.003, until: '2027-12-31', laterRate: 0.005, laterFrom: '2028-01-01' };

// Tools whose results depend on each watcher topic; used when a flagged document has no note yet.
export const TOPIC_TOOLS = {
  luong: ['salary', 'overtime', 'severance'],
  thue: ['salary', 'pitannual', 'hkd'],
  baohiem: ['salary', 'lumpsum', 'pension', 'maternity', 'severance']
};

const dmy = (iso) => String(iso).split('-').reverse().join('/');
const num = (n) => new Intl.NumberFormat('vi-VN').format(n);
const pct = (x) => `${String(+(x * 100).toFixed(2)).replace('.', ',')}%`;
const ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };

/**
 * Note for one flagged document, or null when the site has nothing verified to say about it.
 * { text, effectiveFrom: 'YYYY-MM-DD', tools: [toolId], applied: boolean }
 * applied = the calculators already use the new figures.
 */
export function impactNote(item) {
  const code = String(item?.code || '');
  if (!code) return null;

  // Regional minimum wage: a period in tax-vn.json names this document as its source.
  const i = MIN_WAGE_PERIODS.findIndex((p) => String(p.source || '').includes(code));
  if (i > 0) {
    const p = MIN_WAGE_PERIODS[i];
    const prev = MIN_WAGE_PERIODS[i - 1];
    const steps = Object.keys(p.values).map((r) => `vùng ${ROMAN[r] || r} ${num(prev.values[r])} → ${num(p.values[r])} ₫`).join(', ');
    return {
      text: `Từ ${dmy(p.from)} lương tối thiểu vùng đổi: ${steps} mỗi tháng. Mức này quyết định trần đóng bảo hiểm thất nghiệp (${TAX.insuranceCapMultiplier} lần lương tối thiểu vùng) và trần trợ cấp thất nghiệp. Lương của các tháng trước ${dmy(p.from)} vẫn tính theo mức cũ.`,
      effectiveFrom: p.from,
      tools: ['salary', 'severance'],
      applied: true
    };
  }

  // NQ 43/2026/QH16 + NĐ 398/2026/NĐ-CP: PIT cut on business income. Rate, years and the revenue ceiling are
  // read from src/lib/hkd.js (checked there against Điều 1 NQ 43/2026/QH16 and Điều 2 NĐ 398/2026/NĐ-CP);
  // the decree is in force from 29/10/2026 (Điều 4, also quoted in hkd.js).
  if (code === '398/2026/NĐ-CP' && Object.keys(PIT_CUT).length) {
    const years = Object.keys(PIT_CUT).sort();
    const rates = [...new Set(years.map((y) => PIT_CUT[y]))];
    if (rates.length === 1) {
      return {
        text: `Hộ, cá nhân kinh doanh có doanh thu năm không quá ${num(PIT_CUT_MAX_REVENUE / 1e9)} tỷ đồng được giảm ${pct(rates[0])} số thuế TNCN phải nộp trên thu nhập từ kinh doanh của năm ${years.join(' và ')}.`,
        effectiveFrom: '2026-10-29',
        tools: ['hkd'],
        applied: true
      };
    }
  }

  if (code === ND424_TNLD.code) {
    // The salary tool picks the rate by salary month through employerTnldRate() (tax-vn.json → employer.tnldPeriods),
    // so "applied" means that function returns the decree's rate on the first and last day of the 0,3% period
    // and the later rate from 01/01/2028.
    const same = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;
    const applied = same(employerTnldRate(ND424_TNLD.from), ND424_TNLD.rate)
      && same(employerTnldRate(ND424_TNLD.until), ND424_TNLD.rate)
      && same(employerTnldRate(ND424_TNLD.laterFrom), ND424_TNLD.laterRate);
    return {
      text: `Từ ${dmy(ND424_TNLD.from)} đến hết ${dmy(ND424_TNLD.until)}, doanh nghiệp đóng ${pct(ND424_TNLD.rate)} quỹ lương vào Quỹ tai nạn lao động, bệnh nghề nghiệp; từ ${dmy(ND424_TNLD.laterFrom)} là ${pct(ND424_TNLD.laterRate)}. Đây là khoản doanh nghiệp đóng, lương Net của người lao động không đổi.${applied ? ` Công cụ tính lương tính phần doanh nghiệp đóng theo mức ${pct(ND424_TNLD.rate)} khi bạn chọn tháng tính lương từ ${ND424_TNLD.from.slice(5, 7)}/${ND424_TNLD.from.slice(0, 4)} đến ${ND424_TNLD.until.slice(5, 7)}/${ND424_TNLD.until.slice(0, 4)}.` : ` Công cụ tính lương đang tính phần doanh nghiệp đóng của tháng ${ND424_TNLD.from.slice(5, 7)}/${ND424_TNLD.from.slice(0, 4)} theo mức ${pct(employerTnldRate(ND424_TNLD.from))}.`} ${TNLD_SPECIAL_NOTE.vi}`,
      effectiveFrom: ND424_TNLD.from,
      tools: ['salary'],
      applied
    };
  }
  return null;
}

/**
 * Documents to show on /van-ban-moi: only those the watcher flagged as touching the calculators
 * (`impact: true`), each with its note or, failing that, the tools of its topics.
 */
export function impactItems(items = []) {
  return (items || []).filter((x) => x && x.impact).map((x) => {
    const note = impactNote(x);
    const topicTools = [...new Set((x.topics || []).flatMap((t) => TOPIC_TOOLS[t] || []))];
    return { ...x, note, tools: note ? note.tools : topicTools };
  });
}
