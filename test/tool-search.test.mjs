// Audit home-5: the site search must answer unaccented, partial and synonym queries, and must not return
// junk for short ones. The index is built the same way as /data/search-vi.json (without record pages).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fold, words, prepare, scoreRow, searchRows, buildIndex } from '../src/lib/tool-search.js';
import { TOOLS, toolUrl, toolPriority, getTool } from '../src/data/tools.js';
import { SEARCH_ALIASES, SEARCH_PAGES } from '../src/data/search-aliases.js';

const indexFor = (lang) => {
  const order = toolPriority(lang);
  const rank = (t) => { const i = order.indexOf(t.id); return i < 0 ? 500 : i; };
  const tools = [...TOOLS].sort((a, b) => rank(a) - rank(b));
  const records = lang === 'vi' ? [{ url: '/doi-song/phuong-xa-moi-sau-sap-nhap-ho-chi-minh', title: 'Phường, xã mới Hồ Chí Minh', alias: 'Bà Rịa – Vũng Tàu, Bình Dương, sáp nhập' }] : [];
  return prepare(buildIndex({ tools, aliases: SEARCH_ALIASES, pages: SEARCH_PAGES, records, lang, toolUrl }));
};
const VI = indexFor('vi');
const EN = indexFor('en');
const urls = (q, idx = VI, n = 8) => searchRows(idx, q, n).map((r) => r.u);
const url = (id, lang = 'vi') => toolUrl(id, lang);

test('fold strips Vietnamese accents, đ and punctuation', () => {
  assert.equal(fold('Lương Gross – Net 2026'), 'luong gross net 2026');
  assert.equal(fold('  ĐỔI ngày âm/dương '), 'doi ngay am duong');
  assert.equal(fold(null), '');
  assert.deepEqual(words('Thuế TNCN, 3×4'), ['thuế', 'tncn', '3', '4']);
});

test('unaccented one-word queries from the brief find the tool first', () => {
  assert.equal(urls('luong')[0], url('salary'));
  assert.ok(urls('thue').slice(0, 4).includes(url('pitannual')) && urls('thue').slice(0, 4).includes(url('salary')));
  assert.equal(urls('dien')[0], url('electric'));
  assert.equal(urls('phuong xa')[0], url('address'));
  assert.equal(urls('lich am')[0], url('lunar'));
  assert.equal(urls('vay')[0], url('loan'));
});

test('partial words match from the start of a word only', () => {
  assert.equal(urls('luo')[0], url('salary'));
  assert.equal(urls('phuong x')[0], url('address'));
  assert.deepEqual(urls('uong'), []); // middle of "luong" is not a match
  assert.deepEqual(urls('l'), []); // one letter alone never matches a prefix
});

test('full legal phrases that returned nothing in the audit now find the tool', () => {
  const cases = {
    'thuế thu nhập cá nhân': ['pitannual', 'salary'],
    'bảo hiểm xã hội': ['salary', 'lumpsum', 'pension'],
    'lãi suất': ['loan', 'savings'],
    'hợp đồng lao động': ['documents'],
    'đổi ngày âm': ['lunar'],
    'đổi lịch âm sang dương': ['lunar'],
    'xóa phông': ['compress'],
    'giảm trừ gia cảnh': ['salary', 'pitannual'],
    'người phụ thuộc': ['salary', 'pitannual'],
    'lương tối thiểu vùng': ['salary'],
    'lương cơ sở': ['salary'],
    'tính tiền điện tháng': ['electric']
  };
  for (const [q, want] of Object.entries(cases)) {
    const got = urls(q);
    for (const id of want) assert.ok(got.includes(url(id)), `"${q}" should find ${id}, got ${got.join(', ') || 'nothing'}`);
    assert.equal(got[0], url(want.find((id) => got[0] === url(id)) || want[0]), `"${q}" should rank one of ${want} first`);
  }
  assert.equal(urls('biểu mẫu')[0], '/bieu-mau-nha-nuoc');
});

test('short queries that returned junk in the audit return the right tool and nothing unrelated', () => {
  assert.deepEqual(urls('tử vi').sort(), [url('goodday'), url('numerology'), url('tarot')].sort());
  assert.deepEqual(urls('ô tô'), [url('truocba')]);
  assert.equal(urls('tỷ giá')[0], url('fx'));
  assert.deepEqual(urls('ngày cưới'), [url('goodday')]);
  assert.equal(urls('tăng ca')[0], url('overtime'));
});

test('typing accents separates words that only look alike without them', () => {
  assert.ok(urls('dien').includes(url('area'))); // "dien" could be điện or diện
  assert.ok(!urls('điện').includes(url('area')));
  assert.ok(!urls('lương').includes(url('compress'))); // "dung lượng ảnh"
});

test('former province names find the merged province page', () => {
  assert.equal(urls('binh duong')[0], '/doi-song/phuong-xa-moi-sau-sap-nhap-ho-chi-minh');
});

test('nonsense returns nothing (the UI then shows the empty state)', () => {
  assert.deepEqual(urls('xyzabc'), []);
  assert.deepEqual(urls('   '), []);
  assert.equal(scoreRow(VI[0], ''), 0);
});

test('English index: English words find tools, Vietnamese-only tools rank after global ones', () => {
  assert.equal(urls('resume', EN)[0], url('documents', 'en'));
  assert.equal(urls('mortgage', EN)[0], url('mortgage', 'en'));
  assert.equal(urls('bmi', EN)[0], url('bmi', 'en'));
  assert.ok(urls('salary', EN).includes(url('salary', 'en')));
});

test('every tool is reachable by its own title in both languages, and every alias key is a real tool', () => {
  for (const t of TOOLS) {
    assert.equal(urls(t.title.vi, VI, 3)[0], url(t.id), `vi title "${t.title.vi}"`);
    assert.ok(urls(t.title.en, EN, 3).includes(url(t.id, 'en')), `en title "${t.title.en}"`);
  }
  for (const id of Object.keys(SEARCH_ALIASES)) assert.ok(getTool(id), `alias for unknown tool ${id}`);
});

test('the index stays small enough to fetch on demand', () => {
  const bytes = Buffer.byteLength(JSON.stringify(buildIndex({ tools: TOOLS, aliases: SEARCH_ALIASES, pages: SEARCH_PAGES, lang: 'vi', toolUrl })));
  assert.ok(bytes < 40_000, `search index is ${bytes} bytes`);
});
