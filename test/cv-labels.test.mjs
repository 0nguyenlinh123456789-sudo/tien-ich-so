// Nhãn nói đúng sự thật (studio-12): nhãn ATS, số mẫu CV/portfolio trong tiêu đề, số ảnh trên tờ in trong FAQ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cvTemplates, CV_FILTERS } from '../src/lib/cv-templates.js';
import { PORTFOLIO_STYLES } from '../src/lib/portfolio-templates.js';
import { layoutPhotoSheet } from '../src/lib/photo-sheet.js';
import { TOOLS } from '../src/data/tools.js';

const tool = (id) => TOOLS.find((t) => t.id === id);
const layoutsOf = (lang) => [...new Map(cvTemplates(lang).map((c) => [c.layout, c])).values()];
const sample = (tp) => Object.fromEntries(tp.fields.map((f) => [f.name, f.default ?? '']));
const textOf = (o) => JSON.stringify(o);

test('the "ats" tag is only on designs that render as one plain column: no photo, grid, side column, icon or image', () => {
  for (const lang of ['vi', 'en']) {
    const ats = layoutsOf(lang).filter((l) => l.tags.includes('ats'));
    assert.ok(ats.length >= 3, `${lang}: the filter is not empty`);
    for (const l of ats) {
      assert.equal(l.cols, 1, `${l.layout} is tagged ats but has ${l.cols} columns`);
      assert.equal(l.photo, false, `${l.layout} is tagged ats but shows a photo`);
      const html = l.render({ ...sample(l), photo: '' });
      assert.ok(!/grid-template-columns|column-count|<aside\b|<svg\b|<img\b|<table\b/.test(html), `${l.layout}: grid, side column, icon or image in an ats design`);
      assert.ok(!/flex:\s*1|width:\s*\d+px[^"]*flex-shrink/.test(html), `${l.layout}: side-by-side columns in an ats design`);
      // Chữ đi đúng thứ tự đọc: tên → liên hệ → kinh nghiệm → học vấn.
      const text = html.replace(/<[^>]+>/g, ' ');
      const at = (s) => text.indexOf(s);
      const v = sample(l);
      assert.ok(at(v.fullName) >= 0 && at(v.fullName) < at(v.email) && at(v.email) < at(v.experience.split('|')[1].trim()), `${l.layout}: reading order`);
    }
  }
});

test('the ATS filter and the minimal design say what they are, not "Chuẩn ATS"', () => {
  assert.match(CV_FILTERS.vi.ats, /1 cột, không ảnh/);
  assert.match(CV_FILTERS.en.ats, /1 column, no photo/);
  for (const lang of ['vi', 'en']) {
    for (const l of layoutsOf(lang)) assert.ok(!/chuẩn ats/i.test(l.layoutName), `${lang}/${l.layout}: "${l.layoutName}"`);
    assert.ok(!/chuẩn ats/i.test(Object.values(CV_FILTERS[lang]).join(' ')));
  }
});

test('template counts in titles and descriptions are the counts in the data', () => {
  const cvLayouts = layoutsOf('vi').length;
  const cvPalettes = new Set(cvTemplates('vi').map((c) => c.palette)).size;
  const portfolioStyles = new Set(PORTFOLIO_STYLES.map((s) => s.id)).size;
  assert.equal(PORTFOLIO_STYLES.length, portfolioStyles, 'style ids are unique');
  assert.equal(cvTemplates('vi').length, cvLayouts * cvPalettes);

  const numbers = (id) => {
    const t = tool(id);
    return [...textOf([t.seo, t.desc, t.meta]).matchAll(/(\d+)(?=[- ](?:mẫu|CV layouts|CV Layouts|styles|Templates|portfolio templates|unique))/g)].map((m) => Number(m[1]));
  };
  const docNums = numbers('documents'), pfNums = numbers('portfolio');
  assert.ok(docNums.length >= 2, 'the CV tool states a count');
  assert.ok(pfNums.length >= 4, 'the portfolio tool states a count');
  for (const n of docNums) assert.equal(n, cvLayouts, `CV tool says ${n} but the data has ${cvLayouts} layouts`);
  for (const n of pfNums) assert.equal(n, portfolioStyles, `portfolio tool says ${n} but the data has ${portfolioStyles} styles`);
});

test('no over-promising words in the CV, portfolio and ID-photo entries', () => {
  for (const id of ['documents', 'portfolio', 'compress']) {
    const t = tool(id);
    const text = textOf([t.title, t.seo, t.desc, t.meta]);
    assert.ok(!/độc bản|bảo mật 100%|100% private|Chuẩn ATS|\bAI\b|unique|Distinct/.test(text), `${id}: ${text}`);
  }
});

test('the print-sheet FAQ quotes the numbers the layout function gives', () => {
  const faq = tool('compress').faq.find((f) => /in ảnh thẻ/.test(f.q.vi));
  assert.ok(faq, 'print-sheet FAQ exists');
  const n = (paper, photo) => layoutPhotoSheet({ paper, photo }).count;
  const expected = { vi: `10×15 cm (4R) xếp được ${n('4r', '3x4')} ảnh 3×4 hoặc ${n('4r', '4x6')} ảnh 4×6; tờ A4 xếp được ${n('a4', '3x4')} ảnh 3×4 hoặc ${n('a4', '4x6')} ảnh 4×6`,
    en: `holds ${n('4r', '3x4')} photos of 3×4 cm or ${n('4r', '4x6')} of 4×6 cm; an A4 sheet holds ${n('a4', '3x4')} of 3×4 or ${n('a4', '4x6')} of 4×6` };
  assert.ok(faq.a.vi.includes(expected.vi), faq.a.vi);
  assert.ok(faq.a.en.includes(expected.en), faq.a.en);
  assert.ok(faq.a.vi.includes('300 dpi') && faq.a.en.includes('300 dpi'));
});
