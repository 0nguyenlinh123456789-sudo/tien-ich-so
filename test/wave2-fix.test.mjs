// Wave 2 review fixes: robustness and integration (items 9–14 of the review list).
import './helpers/json-hook.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { loanSchedule, compareLoans, affordability, affordableLoan, clampLoanMonths, MAX_LOAN_MONTHS } = await import('../src/lib/loan.js');
const { savingsSchedule, MAX_SAVINGS_YEARS, MAX_SAVINGS_TERM_MONTHS } = await import('../src/lib/savings.js');
const { workingDays, addWorkingDays, spanTooLong, MAX_SPAN_YEARS, ymdDiff } = await import('../src/lib/date-diff.js');
const { restoreFrom } = await import('../src/scripts/form-state.js');
const { liveRecords, liveSlugs, toolPageRecords, isNoindexRecord, pickDiverse, TOOL_EXAMPLES_VISIBLE } = await import('../src/lib/record-index.js');
const { getAllRecords } = await import('../src/lib/routes.js');
const { PORTFOLIO_STYLES } = await import('../src/lib/portfolio-templates.js');
const { cvTemplates } = await import('../src/lib/cv-templates.js');
const { getTemplates } = await import('../src/lib/doc-templates.js');
const { SECTIONS } = await import('../src/data/tools.js');

const src = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const timed = (fn) => { const t = performance.now(); const value = fn(); return { value, ms: performance.now() - t }; };
// Generous limit: the unclamped versions take seconds to minutes (or run out of memory); the clamped ones a few ms.
const FAST_MS = 1500;

// ---- 9. Vòng lặp không giới hạn ----
test('loan: kỳ hạn 3.000.000 tháng (lấy từ URL) được giới hạn 600 tháng và trả kết quả ngay', () => {
  const { value: r, ms } = timed(() => loanSchedule({ principal: 1e9, annualRate: 10, months: 3_000_000, method: 'annuity' }));
  assert.ok(ms < FAST_MS, `loanSchedule took ${ms} ms`);
  assert.equal(r.months, MAX_LOAN_MONTHS);
  assert.equal(r.rows.length, 600);
  assert.equal(r.monthsCapped, true);
  assert.ok(Number.isFinite(r.totalPaid) && r.totalPaid > 1e9);
  const c = timed(() => compareLoans({ principal: 1e9, annualRate: 10, months: 3_000_000 }));
  assert.ok(c.ms < FAST_MS, `compareLoans took ${c.ms} ms`);
  for (const k of ['reducing', 'annuity', 'flat']) assert.equal(c.value[k].rows.length, 600, k);
  // affordability dùng cùng giới hạn → khớp với lịch trả nợ 600 tháng.
  const a = timed(() => affordability({ monthlyIncome: 20e6, ratio: 0.4, annualRate: 10, months: 3_000_000 }));
  assert.ok(a.ms < FAST_MS);
  assert.deepEqual(a.value, affordability({ monthlyIncome: 20e6, ratio: 0.4, annualRate: 10, months: 600 }));
  assert.equal(affordableLoan({ monthlyIncome: 20e6, annualRate: 0, months: 3_000_000 }), 20e6 * 0.4 * 600);
});

test('loan: clampLoanMonths giữ nguyên kỳ hạn hợp lệ, không đổi kết quả cũ', () => {
  assert.equal(clampLoanMonths(240), 240);
  assert.equal(clampLoanMonths('12'), 12);
  assert.equal(clampLoanMonths(600), 600);
  assert.equal(clampLoanMonths(601), 600);
  assert.equal(clampLoanMonths(Infinity), 600);
  assert.equal(clampLoanMonths(0), 1);
  assert.equal(clampLoanMonths(-5), 1);
  assert.equal(clampLoanMonths('abc'), 1);
  assert.equal(clampLoanMonths(undefined), 1);
  const r = loanSchedule({ principal: 100e6, annualRate: 12, months: 12, method: 'reducing' });
  assert.equal(r.months, 12);
  assert.equal(r.monthsCapped, false);
  assert.equal(Math.round(r.totalInterest), 6_500_000);
});

test('savings: 99.999 năm hoặc kỳ hạn vô lý được giới hạn (50 năm, tối đa 600 kỳ) và trả kết quả ngay', () => {
  const { value: s, ms } = timed(() => savingsSchedule({ p: 100e6, r: 6, t: 1, years: 99_999, roll: true }));
  assert.ok(ms < FAST_MS, `savingsSchedule took ${ms} ms`);
  assert.equal(s.terms, MAX_SAVINGS_YEARS * 12);
  assert.equal(s.rows.length, 600);
  assert.equal(s.months, 600);
  assert.equal(s.capped, true);
  assert.ok(Number.isFinite(s.end));
  const tiny = timed(() => savingsSchedule({ p: 100e6, r: 6, t: 0.0001, years: 50 }));
  assert.ok(tiny.ms < FAST_MS);
  assert.equal(tiny.value.term, 1);
  assert.equal(tiny.value.rows.length, 600);
  const huge = savingsSchedule({ p: 100e6, r: 6, t: 3_000_000, years: 50 });
  assert.equal(huge.term, MAX_SAVINGS_TERM_MONTHS);
  assert.equal(huge.terms, 1);
  assert.equal(huge.capped, true);
  assert.equal(savingsSchedule({ p: 100e6, r: 6, t: 1, years: Infinity }).rows.length, 600);
  // Trong giới hạn: như cũ.
  const ok = savingsSchedule({ p: 100e6, r: 6, t: 6, years: 2, roll: true });
  assert.equal(ok.terms, 4);
  assert.equal(ok.term, 6);
  assert.equal(ok.capped, false);
  assert.equal(Math.round(ok.end), 112_550_881);
  assert.equal(savingsSchedule({ p: 100e6, r: 6, t: 1, years: 50 }).capped, false);
});

test('date-diff: khoảng trên 200 năm (năm 99999) không đếm từng ngày – trả "quá dài" ngay', () => {
  const a = new Date(2026, 0, 1), far = new Date(99999, 0, 1);
  assert.equal(spanTooLong(a, far), true);
  const { value: w, ms } = timed(() => workingDays(a, far, { inclusive: true, skipHolidays: true }));
  assert.ok(ms < FAST_MS, `workingDays took ${ms} ms`);
  assert.deepEqual(w, { tooLong: true, count: null, rest: null, skipped: [], uncovered: [] });
  assert.equal(workingDays(far, a).tooLong, true); // không phụ thuộc thứ tự
  const year1 = new Date(2000, 0, 1); year1.setFullYear(1); // ô ngày cho gõ năm 0001
  assert.equal(workingDays(year1, a).tooLong, true);
  // Đúng 200 năm vẫn tính (và nhanh); 201 năm thì không.
  assert.equal(MAX_SPAN_YEARS, 200);
  const ok = timed(() => workingDays(new Date(1900, 0, 1), new Date(2100, 0, 1)));
  assert.ok(ok.ms < FAST_MS, `200 years took ${ok.ms} ms`);
  assert.equal(ok.value.tooLong, undefined);
  assert.equal(ok.value.count + ok.value.rest, Math.round((+new Date(2100, 0, 1) - +new Date(1900, 0, 1)) / 864e5));
  assert.equal(spanTooLong(new Date(1900, 0, 1), new Date(2101, 6, 1)), true);
  // Ngày không hợp lệ không bị coi là "quá dài" và không lặp.
  assert.equal(spanTooLong(new Date(NaN), a), false);
  assert.equal(workingDays(new Date(NaN), a).count, 0);
  // Các hàm còn lại vốn không lặp theo ngày: vẫn nhanh với năm 99999.
  const y = timed(() => ymdDiff(a, far));
  assert.ok(y.ms < FAST_MS);
  assert.equal(y.value[0], 99999 - 2026);
  assert.ok(timed(() => addWorkingDays(far, 1e9, { skipHolidays: true })).ms < 5000); // giới hạn 200.000 bước có sẵn
});

test('DateTool: ô ngày có min/max và dùng spanTooLong trước khi tính', () => {
  const s = src('src/components/tools/DateTool.astro');
  assert.equal((s.match(/type="date" name="[ab]"[^>]*min=\{DATE_MIN\} max=\{DATE_MAX\}/g) || []).length, 4);
  assert.match(s, /const DATE_MIN = '1900-01-01'/);
  assert.match(s, /const DATE_MAX = '2100-12-31'/);
  assert.match(s, /spanTooLong\(a, b\)/);
  assert.match(s, /Khoảng thời gian quá dài/);
});

// ---- 10. form-state: giá trị radio/select từ URL phải thuộc các lựa chọn ----
const field = (o) => ({ type: 'text', value: '', dataset: {}, ...o });
const fakeForm = () => ({ elements: [
  field({ name: 'method', type: 'radio', value: 'reducing', checked: true }),
  field({ name: 'method', type: 'radio', value: 'annuity', checked: false }),
  field({ name: 'date', type: 'select-one', value: '2026-01-01', options: [{ value: '2027-02-01' }, { value: '2027-01-01' }, { value: '2026-01-01' }] }),
  field({ name: 'principal', value: '1.000.000.000', dataset: { money: '' } }),
  field({ name: 'months', type: 'number', value: '240' }),
  field({ name: 'promo', type: 'checkbox', checked: false }),
  field({ name: '', value: 'ignored' }),
  field({ name: 'file', type: 'file', value: '' })
] });

test('form-state restoreFrom: radio/select chỉ nhận giá trị có trong lựa chọn; link sai không làm trống nhóm radio hay select', () => {
  const f = fakeForm();
  assert.equal(restoreFrom(f, new URLSearchParams('method=hack&date=2027-03-01&utm_source=zalo')), false);
  assert.equal(f.elements[0].checked, true);
  assert.equal(f.elements[1].checked, false);
  assert.equal(f.elements[2].value, '2026-01-01');
  // Giá trị hợp lệ vẫn được khôi phục như trước.
  assert.equal(restoreFrom(f, new URLSearchParams('method=annuity&date=2027-02-01&principal=500000000&months=120&promo=1')), true);
  assert.equal(f.elements[0].checked, false);
  assert.equal(f.elements[1].checked, true);
  assert.equal(f.elements[2].value, '2027-02-01');
  assert.equal(f.elements[3].value.replace(/\D/g, ''), '500000000');
  assert.equal(f.elements[4].value, '120');
  assert.equal(f.elements[5].checked, true);
  // Một phần hợp lệ, một phần sai: phần sai bị bỏ qua, phần đúng vẫn nhận.
  const g = fakeForm();
  assert.equal(restoreFrom(g, new URLSearchParams('method=%3Cscript%3E&months=36')), true);
  assert.equal(g.elements[0].checked, true);
  assert.equal(g.elements[4].value, '36');
});

// ---- 11. Trang lịch âm ngày đã qua không còn được nối tới ----
test('liveRecords/liveSlugs: bỏ trang ngày, tháng đã qua và trang noindex', () => {
  const recs = [
    { tool: 'lunar', slug: 'lich-am-ngay-30-thang-11-nam-2026', params: { d: 30, m: 11, y: 2026 } },
    { tool: 'lunar', slug: 'lich-am-ngay-2-thang-12-nam-2026', params: { d: 2, m: 12, y: 2026 } },
    { tool: 'lunar', slug: 'lich-am-ngay-3-thang-12-nam-2026', params: { d: 3, m: 12, y: 2026 } },
    { tool: 'lunar', slug: 'lich-am-thang-11-nam-2026', params: { m: 11, y: 2026 } },
    { tool: 'lunar', slug: 'lich-am-thang-12-nam-2026', params: { m: 12, y: 2026 } },
    { tool: 'salary', slug: 'luong-20-trieu', params: {} },
    { tool: 'salary', slug: 'trang-mong', params: {}, noindex: true },
    null
  ];
  assert.deepEqual(liveSlugs(recs, '2026-12-02'), ['lich-am-ngay-2-thang-12-nam-2026', 'lich-am-ngay-3-thang-12-nam-2026', 'lich-am-thang-12-nam-2026', 'luong-20-trieu']);
  assert.equal(liveRecords(recs, '2026-12-04').some((r) => r.slug.startsWith('lich-am-ngay')), false);
  assert.deepEqual(liveSlugs(undefined), []);
});

test('seo-content (ngày liền kề) và LunarTool (dayRanges) chỉ lấy trang còn hiệu lực', () => {
  assert.match(src('src/lib/seo-content.js'), /PUBLISHED_SLUGS = new Set\(liveSlugs\(getAllRecords\(\)\.filter\(\(r\) => r\.lang === 'vi'\)\)\)/);
  assert.match(src('src/components/tools/LunarTool.astro'), /for \(const r of liveRecords\(getAllRecords\(\)\)\)/);
  // Dữ liệu thật: không trang lịch âm ngày nào đã qua nằm trong danh sách được nối.
  const live = new Set(liveSlugs(getAllRecords().filter((r) => r.lang === 'vi')));
  for (const r of getAllRecords()) if (r.lang === 'vi' && isNoindexRecord(r)) assert.ok(!live.has(r.slug), r.slug);
});

// ---- 12. Trang công cụ nối tới mọi trang bài viết còn được index ----
test('toolPageRecords: đủ mọi bản ghi còn hiệu lực, 24 mục đầu là phần chọn đa dạng, không trùng, không có trang noindex/đã qua', () => {
  const recs = [];
  for (let i = 1; i <= 42; i++) recs.push({ tool: 'water', slug: `tien-nuoc-ha-noi-${i}-m3`, title: `Tiền nước ${i} m3`, params: { m3: i } });
  for (let i = 1; i <= 20; i++) recs.push({ tool: 'water', slug: `tien-nuoc-tp-hcm-${i}-m3`, title: `Tiền nước HCM ${i} m3`, params: { m3: i } });
  recs.push({ tool: 'water', slug: 'tien-nuoc-an', title: 'x', params: {}, noindex: true });
  const out = toolPageRecords(recs, { today: '2026-12-02' });
  assert.equal(out.length, 62);
  assert.equal(new Set(out.map((r) => r.slug)).size, 62);
  assert.ok(!out.some((r) => r.noindex));
  const head = pickDiverse(recs, { limit: TOOL_EXAMPLES_VISIBLE, perFamily: 12, perTool: TOOL_EXAMPLES_VISIBLE, today: '2026-12-02' });
  assert.deepEqual(out.slice(0, TOOL_EXAMPLES_VISIBLE).map((r) => r.slug), head.map((r) => r.slug));
  // Phần còn lại theo thứ tự tự nhiên của slug (2 trước 10).
  const tail = out.slice(TOOL_EXAMPLES_VISIBLE).map((r) => r.slug);
  assert.deepEqual(tail, [...tail].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })));
  // Trang ngày đã qua không được liệt kê.
  const lunar = [
    { tool: 'lunar', slug: 'lich-am-ngay-1-thang-12-nam-2026', title: 'a', params: { d: 1, m: 12, y: 2026 } },
    { tool: 'lunar', slug: 'lich-am-ngay-5-thang-12-nam-2026', title: 'b', params: { d: 5, m: 12, y: 2026 } }
  ];
  assert.deepEqual(toolPageRecords(lunar, { today: '2026-12-02' }).map((r) => r.slug), ['lich-am-ngay-5-thang-12-nam-2026']);
  assert.deepEqual(toolPageRecords([]), []);
  assert.deepEqual(toolPageRecords(undefined), []);
});

test('dữ liệu thật: mọi trang bài viết còn được index đều có trong danh sách của trang công cụ tương ứng', () => {
  const byKey = new Map();
  for (const r of getAllRecords()) { const k = `${r.lang}:${r.tool}`; if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(r); }
  let live = 0;
  for (const [k, list] of byKey) {
    const linked = new Set(toolPageRecords(list).map((r) => r.slug));
    for (const r of list) if (!isNoindexRecord(r)) { live++; assert.ok(linked.has(r.slug), `${k}: ${r.slug} không được nối từ trang công cụ`); }
  }
  assert.ok(live > 100);
  const routes = src('src/lib/routes.js');
  assert.match(routes, /const toolList = \(list\) => toolPageRecords\(list, \{ toolOrder, today \}\)/);
  const page = src('src/components/SectionPage.astro');
  assert.match(page, /data-tool-examples=\{kind === 'tool' \? toolId : undefined\}/);
  assert.match(page, /<details class="mt-3" data-examples-more>/);
  assert.match(page, /Xem thêm ví dụ \(\$\{examplesMore\.length\}\)/);
  assert.match(src('scripts/check-site.mjs'), /is not linked from its tool page/);
});

// ---- 13. Số mẫu portfolio / CV ghi trên trang khớp dữ liệu ----
test('số mẫu ghi trên trang chủ và meta khớp PORTFOLIO_STYLES (120) và số bố cục CV (108)', () => {
  const nP = PORTFOLIO_STYLES.length;
  const nCv = new Set(cvTemplates('vi').map((c) => c.layout)).size;
  assert.equal(nP, 120);
  assert.equal(nCv, 108);
  const home = src('src/components/HomePage.astro');
  assert.ok(home.includes(`${nP}-template Portfolio Builder, ${nCv}-layout Resume/CV`));
  assert.ok(home.includes(`badge: '${nP} Styles', name: 'Portfolio Studio'`));
  assert.ok(home.includes(`badge: '${nCv} Layouts', name: 'Resume & Contracts'`));
  assert.ok(home.includes(`portfolio: '${nP} mẫu`));
  assert.ok(home.includes(`portfolio: '${nP} Styles`));
  assert.ok(home.includes(`documents: '${nCv} CV`));
  assert.ok(home.includes(`${nP} Portfolio Styles, `) && home.includes(`${nCv} CV Layouts`));
  // Không còn chỗ nào gắn con số của CV cho portfolio.
  assert.doesNotMatch(home, new RegExp(`portfolio: '${nCv} |${nCv}-template Portfolio|badge: '${nCv} Styles'|${nCv} Bespoke`));
  const meta = Object.values(SECTIONS).map((s) => s.meta).filter(Boolean);
  const office = meta.find((m) => /portfolio/i.test(m.en || ''));
  assert.ok(office, 'section meta mentioning the portfolio');
  assert.ok(office.vi.includes(`CV ${nCv} mẫu, portfolio ${nP} mẫu`));
  assert.ok(office.en.includes(`${nCv}-style CV builder, portfolio site with ${nP} styles`));
  assert.ok(src('src/config/monetization.json').includes(`Portfolio Studio (${nP} Styles)`));
});

// ---- 14. doc-templates: ngày tháng đi vào innerHTML phải được thoát ----
test('doc-templates viDate: ngày bị sửa tay trong bản nháp không chèn được thẻ HTML', () => {
  const evil = '2026-01-<img src=x onerror=alert(1)>';
  const tpls = getTemplates('vi').filter((t) => t.group === 'vn' && t.fields.some((f) => f.name === 'signDate'));
  assert.ok(tpls.length >= 5);
  for (const t of tpls) {
    const v = Object.fromEntries(t.fields.map((f) => [f.name, f.default ?? '']));
    for (const f of t.fields) if (/date|dob/i.test(f.name)) v[f.name] = evil;
    const html = t.render(v);
    assert.ok(!html.includes('<img src=x'), `${t.id}: date inserted unescaped`);
    assert.ok(!/onerror=alert\(1\)>/.test(html.replace(/&lt;img src=x onerror=alert\(1\)&gt;/g, '')), `${t.id}`);
  }
  // Ngày hợp lệ in như cũ.
  const lao = getTemplates('vi').find((t) => t.id === 'laodong');
  const v = Object.fromEntries(lao.fields.map((f) => [f.name, f.default ?? '']));
  v.signDate = '2026-12-02';
  assert.ok(lao.render(v).includes('ngày 02 tháng 12 năm 2026'));
});

// ---- 15. Lần bấm đầu vào nút trong kết quả bị mất vì `change` dựng lại kết quả ----
const { guardRender, formStateKey } = await import('../src/lib/render-guard.js');
const liveForm = () => ({ elements: [
  { name: 'acc', type: 'text', value: '' },
  { name: 'bank', type: 'select-one', value: 'vcb' },
  { name: 'mode', type: 'radio', value: 'a', checked: true },
  { name: 'mode', type: 'radio', value: 'b', checked: false },
  { name: '', type: 'text', value: '' }, // ô không có name vẫn được tính
  { name: 'go', type: 'submit', value: 'x' }
] });

test('guardRender: change sau input với cùng số liệu không dựng lại kết quả (nút vừa nhấn còn nguyên)', () => {
  const form = liveForm();
  const out = { firstChild: null };
  let renders = 0;
  const calc = () => { renders++; out.firstChild = { id: renders }; }; // như out.innerHTML = …: nút cũ bị thay
  const onEdit = guardRender(form, out, calc);
  calc(); // lần tính lúc tải trang (gọi thẳng)
  form.elements[0].value = '0123456789';
  onEdit(); // input
  assert.equal(renders, 2);
  const button = out.firstChild;
  onEdit(); // change khi rời ô nhập (đúng lúc mousedown vào nút trong kết quả)
  assert.equal(renders, 2);
  assert.equal(out.firstChild, button, 'nút đang được nhấn không bị thay');
  // Đổi số liệu thật thì vẫn tính lại: ô có name, radio, và ô không có name.
  form.elements[1].value = 'tcb'; onEdit(); assert.equal(renders, 3);
  onEdit(); assert.equal(renders, 3);
  form.elements[2].checked = false; form.elements[3].checked = true; onEdit(); assert.equal(renders, 4);
  form.elements[4].value = '9'; onEdit(); assert.equal(renders, 5);
});

test('guardRender: kết quả bị dựng lại ở nơi khác (Đặt lại, đổi chế độ) thì lần sửa sau luôn tính lại – không bao giờ để kết quả cũ', () => {
  const form = liveForm();
  const out = { firstChild: null };
  let renders = 0;
  const calc = () => { renders++; out.firstChild = { id: renders }; };
  const onEdit = guardRender(form, out, calc);
  form.elements[0].value = '111'; onEdit(); // trạng thái K1
  assert.equal(renders, 1);
  form.elements[0].value = ''; calc(); // "Đặt lại": form về mặc định, gọi thẳng calc()
  assert.equal(renders, 2);
  form.elements[0].value = '111'; onEdit(); // gõ lại đúng K1: phải tính lại dù khóa trùng lần onEdit trước
  assert.equal(renders, 3);
  // Kết quả trống (chưa có gì để bấm) thì không bỏ qua lần nào.
  const empty = { firstChild: null };
  let n = 0;
  const g = guardRender(form, empty, () => { n++; });
  g(); g();
  assert.equal(n, 2);
  // calc tự chỉnh ô nhập (vd định dạng số): khóa lấy sau khi tính nên lần change kế tiếp vẫn được bỏ qua.
  const f2 = liveForm(); const o2 = { firstChild: null }; let r2 = 0;
  const g2 = guardRender(f2, o2, () => { r2++; f2.elements[0].value = '1.000'; o2.firstChild = { r2 }; });
  f2.elements[0].value = '1000'; g2(); g2();
  assert.equal(r2, 1);
});

test('formStateKey: phân biệt mọi thay đổi của ô nhập, bỏ qua nút và ô tệp', () => {
  const a = liveForm(), b = liveForm();
  assert.equal(formStateKey(a), formStateKey(b));
  b.elements[5].value = 'khác'; // nút submit
  assert.equal(formStateKey(a), formStateKey(b));
  b.elements[3].checked = true;
  assert.notEqual(formStateKey(a), formStateKey(b));
  assert.equal(formStateKey({ elements: [] }), '');
  assert.equal(formStateKey(null), '');
});

test('các công cụ tính ngay khi gõ dùng guardRender cho cả input lẫn change; live-run ghi URL lặng lẽ không tính lại', () => {
  for (const t of ['Qr', 'Severance', 'Hkd', 'Overtime', 'PitAnnual', 'Area', 'Bhxh', 'Gpa', 'GradeAvg', 'Ielts', 'Pregnancy', 'RegistrationFee', 'RetirementAge', 'Vat', 'Water']) {
    const s = src(`src/components/tools/${t}Tool.astro`);
    assert.match(s, /const onEdit = guardRender\(form, out, calc\);\s+form\.addEventListener\('input', onEdit\);/, t);
    assert.match(s, /form\.addEventListener\('change', onEdit\);/, t);
    assert.doesNotMatch(s, /form\.addEventListener\('(input|change)', calc\)/, t);
  }
  const run = src('src/scripts/live-run.js');
  assert.match(run, /if \(quiet && formStateKey\(form\) === lastKey\) return;/);
  assert.match(run, /form\.addEventListener\('focusout', \(\) => \{ if \(timer\) sync\(true\); \}\);/);
  assert.match(src('src/components/tools/SalaryTool.astro'), /if \(qs === lastQs\) return;/);
});

// ---- 17. Lịch âm: một thẻ chi tiết duy nhất ----
test('LunarTool: ô đổi ngày không dựng thẻ chi tiết lần thứ hai, chỉ chọn ngày trên lịch và cuộn tới thẻ', () => {
  const s = src('src/components/tools/LunarTool.astro');
  assert.equal((s.match(/dayCard\(p, (true|false)\)/g) || []).length, 1, 'dayCard chỉ được dựng ở thẻ chi tiết dưới lịch');
  assert.match(s, /box\.innerHTML = dayCard\(p, true\);/);
  assert.match(s, /select\(p, \{ url: user, scroll: user \}\);/);
});

// ---- 18. "Xóa dữ liệu đã lưu" phải bấm hai lần ----
const { twoStepButton } = await import('../src/scripts/study-state.js');
const fakeButton = (text) => {
  const attrs = new Set(); let handler = null;
  return {
    textContent: text, attrs,
    addEventListener: (type, fn) => { if (type === 'click') handler = fn; },
    setAttribute: (k) => attrs.add(k), removeAttribute: (k) => attrs.delete(k),
    click: () => handler()
  };
};

test('twoStepButton: lần bấm đầu chỉ hỏi lại, lần hai mới xóa; quá thời gian thì trở về bình thường', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const btn = fakeButton('Xóa dữ liệu đã lưu');
  const log = [];
  twoStepButton(btn, () => log.push('deleted'), { confirmText: 'Bấm lần nữa để xóa', ms: 5000, onArm: () => log.push('arm'), onDisarm: () => log.push('disarm') });
  btn.click();
  assert.deepEqual(log, ['arm']);
  assert.equal(btn.textContent, 'Bấm lần nữa để xóa');
  assert.ok(btn.attrs.has('data-armed'));
  // Không bấm tiếp: hết 5 giây nút trở lại như cũ, không xóa gì.
  t.mock.timers.tick(5000);
  assert.deepEqual(log, ['arm', 'disarm']);
  assert.equal(btn.textContent, 'Xóa dữ liệu đã lưu');
  assert.ok(!btn.attrs.has('data-armed'));
  // Bấm hai lần liên tiếp: xóa đúng một lần.
  btn.click(); btn.click();
  assert.deepEqual(log, ['arm', 'disarm', 'arm', 'deleted']);
  assert.equal(btn.textContent, 'Xóa dữ liệu đã lưu');
  t.mock.timers.tick(10000);
  assert.deepEqual(log, ['arm', 'disarm', 'arm', 'deleted']);
  // Ba công cụ học tập dùng chung study-state.js.
  assert.match(src('src/scripts/study-state.js'), /twoStepButton\(clearBtn, \(\) => \{ store\.del\(opts\.key\); location\.href = location\.pathname; \}/);
  for (const tool of ['Gpa', 'GradeAvg', 'Ielts']) assert.match(src(`src/components/tools/${tool}Tool.astro`), /bindStudyForm\(/, tool);
});
