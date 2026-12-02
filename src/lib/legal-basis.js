// "Căn cứ số liệu · đối chiếu lần cuối" block shown under a tool (audit home-7), see components/LegalBasis.astro.
// Nothing here is a new figure: values, effective dates and the check date are read from
// src/config/tax-vn.json at build time, and every document number below is quoted from that file's `_note`
// (test/legal-basis.test.mjs fails if one of them no longer appears there). Minimum-wage documents come
// from regionalMinWagePeriods[].source.
//
// Other tools can feed the same block without touching this file: give the tool entry in tools.js
//   legal: { verifiedAt: 'YYYY-MM-DD', items: [{ label: { vi, en }, value: { vi, en }, doc: '…' }] }
// and SectionPage passes it through as `extra`.
import { TAX_CONFIG as TAX, MIN_WAGE_PERIODS, periodRange } from './salary.js';

const num = (n, lang) => new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'vi-VN').format(n);
const pct = (x, lang) => { const s = String(+(x * 100).toFixed(2)); return `${lang === 'en' ? s : s.replace('.', ',')}%`; };
export const dmy = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(String(iso || '')) ? String(iso).split('-').reverse().join('/') : '');

/** Figures of tax-vn.json a tool can rely on. `doc` strings are quoted from tax-vn.json `_note`. */
export const TAX_FIGURES = {
  deduction: {
    doc: 'NQ 110/2025/UBTVQH15',
    label: { vi: 'Giảm trừ gia cảnh', en: 'Family deductions' },
    value: (lang) => (lang === 'en'
      ? `${num(TAX.personalDeduction, lang)} VND/month for the taxpayer, ${num(TAX.dependentDeduction, lang)} VND/month per dependent, from ${dmy(TAX.effectiveFrom)}`
      : `bản thân ${num(TAX.personalDeduction, lang)} ₫/tháng, mỗi người phụ thuộc ${num(TAX.dependentDeduction, lang)} ₫/tháng, từ ${dmy(TAX.effectiveFrom)}`)
  },
  brackets: {
    doc: 'Luật Thuế TNCN 109/2025/QH15',
    label: { vi: 'Biểu thuế lũy tiến', en: 'Progressive tax table' },
    value: (lang) => {
      const b = TAX.taxBrackets;
      return lang === 'en'
        ? `${b.length} brackets, ${pct(b[0].rate, lang)} to ${pct(b[b.length - 1].rate, lang)}`
        : `${b.length} bậc, từ ${pct(b[0].rate, lang)} đến ${pct(b[b.length - 1].rate, lang)}`;
    }
  },
  baseSalary: {
    doc: 'NĐ 161/2026/NĐ-CP',
    label: { vi: 'Lương cơ sở', en: 'Base salary' },
    value: (lang) => (lang === 'en'
      ? `${num(TAX.baseSalary, lang)} VND/month from ${dmy(TAX.baseSalaryEffectiveFrom)}`
      : `${num(TAX.baseSalary, lang)} ₫/tháng từ ${dmy(TAX.baseSalaryEffectiveFrom)}`)
  },
  minWage: {
    // One line per period; the browser picks the period in force for the chosen month.
    doc: null,
    label: { vi: 'Lương tối thiểu vùng', en: 'Regional minimum wage' },
    rows: (lang) => MIN_WAGE_PERIODS.map((p) => ({
      doc: p.source,
      value: lang === 'en' ? `region I ${num(p.values['1'], lang)} VND/month (${periodRange(p, lang)})` : `vùng I ${num(p.values['1'], lang)} ₫/tháng (${periodRange(p, lang)})`
    }))
  },
  uiCap: {
    doc: 'khoản 2 Điều 34 Luật Việc làm 74/2025/QH15',
    label: { vi: 'Trần đóng bảo hiểm thất nghiệp', en: 'Unemployment-insurance salary cap' },
    value: (lang) => (lang === 'en' ? `${TAX.insuranceCapMultiplier} × the regional minimum wage` : `${TAX.insuranceCapMultiplier} lần lương tối thiểu vùng`)
  }
};

/** Which of those figures each calculator uses (see the imports of tax-vn.json in src/lib). */
export const TOOL_FIGURES = {
  salary: ['deduction', 'brackets', 'minWage', 'baseSalary', 'uiCap'],
  pitannual: ['deduction', 'brackets'],
  severance: ['minWage'],
  maternity: ['baseSalary'],
  lumpsum: ['baseSalary'],
  pension: ['baseSalary']
};

/**
 * { verifiedAt: 'dd/mm/yyyy', items: [{ label, value, doc }] } for a tool, or null when the site has no
 * recorded basis and check date for it. `extra` is the optional `legal` object of the tool entry.
 */
export function legalBasisFor(toolId, lang = 'vi', extra = null) {
  const L = lang === 'en' ? 'en' : 'vi';
  const items = [];
  for (const key of TOOL_FIGURES[toolId] || []) {
    const f = TAX_FIGURES[key];
    if (f.rows) for (const r of f.rows(L)) items.push({ label: f.label[L], value: r.value, doc: r.doc });
    else items.push({ label: f.label[L], value: f.value(L), doc: f.doc });
  }
  let verifiedIso = items.length ? TAX.verifiedAt : '';
  if (extra && Array.isArray(extra.items) && extra.items.length && dmy(extra.verifiedAt)) {
    for (const it of extra.items) {
      const pick = (v) => (v && typeof v === 'object' ? v[L] || v.vi || '' : v || '');
      if (pick(it.label) && it.doc) items.push({ label: pick(it.label), value: pick(it.value), doc: String(it.doc) });
    }
    // Two sources checked on different days: show the older date.
    verifiedIso = verifiedIso && verifiedIso < extra.verifiedAt ? verifiedIso : extra.verifiedAt;
  }
  const verifiedAt = dmy(verifiedIso);
  if (!items.length || !verifiedAt) return null;
  return { verifiedAt, items };
}
