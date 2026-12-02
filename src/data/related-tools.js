// "Công cụ liên quan" under every tool: what people usually do right after the task they just finished
// (lương → quyết toán thuế, tăng ca; vay → tiết kiệm; lịch âm → ngày tốt, đếm ngược Tết; điểm TB → GPA, IELTS).
// Keyed by tool id so tool entries in tools.js stay untouched. Pure data, no imports.
//
// An entry is a tool id, or `page:<key>` for a static page listed in RELATED_PAGES.
// Rules (checked by test/related-tools.test.mjs):
//   - only the career tools (documents, portfolio, compress, forms, textcount, qr) may point at Portfolio;
//   - a tool never lists itself; every id must exist in tools.js.
// A tool with no entry here (for example one added later) falls back to the other tools of its section,
// see nextStepToolsFor() in tools.js.

export const RELATED_PAGES = {
  'official-forms': { href: '/bieu-mau-nha-nuoc', icon: '🏛️', lang: ['vi'], title: { vi: 'Biểu mẫu nhà nước', en: 'Official forms (Vietnamese)' }, desc: { vi: 'Tờ khai cư trú, trợ cấp thất nghiệp, thuế.', en: 'Residence, unemployment and tax forms.' } },
  'legal-updates': { href: '/van-ban-moi', icon: '📜', lang: ['vi'], title: { vi: 'Văn bản pháp luật mới', en: 'New legal documents (Vietnamese)' }, desc: { vi: 'Văn bản mới ảnh hưởng tới cách tính.', en: 'New documents that change the figures.' } }
};

export const RELATED_VI = {
  // Lương, thuế, bảo hiểm
  salary: ['pitannual', 'overtime', 'severance', 'maternity'],
  pitannual: ['salary', 'overtime', 'hkd', 'savings'],
  overtime: ['salary', 'pitannual', 'holidays', 'severance'],
  severance: ['lumpsum', 'page:official-forms', 'forms', 'documents'],
  lumpsum: ['pension', 'retireage', 'severance', 'savings'],
  pension: ['retireage', 'lumpsum', 'savings', 'fire'],
  retireage: ['pension', 'lumpsum', 'age', 'savings'],
  maternity: ['pregnancy', 'salary', 'holidays', 'lumpsum'],
  hkd: ['qr', 'page:official-forms', 'moneywords', 'vat'],
  vat: ['hkd', 'percent', 'moneywords', 'qr'],
  // Vay, tiết kiệm, đầu tư
  loan: ['savings', 'fire', 'truocba', 'salary'],
  savings: ['loan', 'fire', 'fx', 'percent'],
  fire: ['savings', 'pension', 'retireage', 'loan'],
  fx: ['convert', 'savings', 'moneywords', 'percent'],
  truocba: ['loan', 'moneywords', 'savings', 'vat'],
  mortgage: ['loan', 'savings', 'fx', 'fire'],
  // Lịch, ngày tháng, vận mệnh
  lunar: ['goodday', 'countdown', 'holidays', 'numerology'],
  goodday: ['lunar', 'holidays', 'numerology', 'countdown'],
  numerology: ['tarot', 'goodday', 'lunar', 'age'],
  tarot: ['numerology', 'goodday', 'lunar', 'countdown'],
  holidays: ['lunar', 'countdown', 'overtime', 'datediff'],
  countdown: ['lunar', 'holidays', 'datediff', 'age'],
  age: ['datediff', 'retireage', 'countdown', 'numerology'],
  datediff: ['age', 'countdown', 'holidays', 'lunar'],
  // Nhà cửa, đời sống
  address: ['page:official-forms', 'forms', 'documents', 'truocba'],
  electric: ['water', 'percent', 'convert', 'savings'],
  water: ['electric', 'percent', 'convert', 'area'],
  area: ['convert', 'percent', 'loan', 'truocba'],
  convert: ['area', 'fx', 'percent', 'bmi'],
  percent: ['vat', 'savings', 'convert', 'diemtb'],
  tip: ['percent', 'fx', 'convert', 'vat'],
  bmi: ['pregnancy', 'age', 'convert', 'percent'],
  pregnancy: ['maternity', 'bmi', 'datediff', 'countdown'],
  // Học tập
  diemtb: ['gpa', 'ielts', 'percent', 'countdown'],
  gpa: ['diemtb', 'ielts', 'percent', 'documents'],
  ielts: ['gpa', 'diemtb', 'countdown', 'documents'],
  // Hồ sơ, văn phòng
  documents: ['forms', 'compress', 'portfolio', 'salary'],
  forms: ['documents', 'page:official-forms', 'severance', 'compress'],
  portfolio: ['documents', 'compress', 'qr', 'textcount'],
  compress: ['documents', 'forms', 'portfolio', 'qr'],
  qr: ['hkd', 'moneywords', 'vat', 'portfolio'],
  moneywords: ['documents', 'vat', 'qr', 'forms'],
  textcount: ['documents', 'forms', 'moneywords', 'portfolio']
};

// English edition: only where it differs (Vietnam-only tools are secondary there). Others reuse RELATED_VI.
export const RELATED_EN = {
  mortgage: ['loan', 'fire', 'savings', 'fx'],
  loan: ['mortgage', 'savings', 'fire', 'percent'],
  savings: ['fire', 'loan', 'fx', 'percent'],
  fire: ['savings', 'mortgage', 'loan', 'fx'],
  fx: ['convert', 'savings', 'moneywords', 'percent'],
  vat: ['percent', 'tip', 'moneywords', 'fx'],
  tip: ['percent', 'fx', 'convert', 'vat'],
  percent: ['tip', 'vat', 'convert', 'gpa'],
  convert: ['area', 'fx', 'percent', 'bmi'],
  area: ['convert', 'percent', 'mortgage', 'loan'],
  bmi: ['pregnancy', 'age', 'convert', 'percent'],
  pregnancy: ['bmi', 'datediff', 'age', 'countdown'],
  age: ['datediff', 'countdown', 'bmi', 'numerology'],
  datediff: ['age', 'countdown', 'convert', 'percent'],
  countdown: ['datediff', 'age', 'goodday', 'numerology'],
  gpa: ['ielts', 'percent', 'documents', 'countdown'],
  ielts: ['gpa', 'documents', 'countdown', 'percent'],
  numerology: ['tarot', 'goodday', 'age', 'countdown'],
  tarot: ['numerology', 'goodday', 'countdown', 'age'],
  goodday: ['numerology', 'tarot', 'countdown', 'datediff'],
  documents: ['forms', 'compress', 'portfolio', 'textcount'],
  forms: ['documents', 'compress', 'textcount', 'moneywords'],
  qr: ['moneywords', 'portfolio', 'compress', 'vat'],
  moneywords: ['documents', 'vat', 'qr', 'forms']
};

/** Tools that may recommend the Portfolio builder. Everything else must not. */
export const CAREER_TOOLS = ['documents', 'portfolio', 'compress', 'forms', 'textcount', 'qr'];

/** Related entry keys for a tool, most relevant first; [] when the tool has no entry (caller falls back to its section). */
export function relatedIds(toolId, lang = 'vi') {
  const list = (lang === 'en' && RELATED_EN[toolId]) || RELATED_VI[toolId] || [];
  return list.filter((id) => id !== toolId);
}
