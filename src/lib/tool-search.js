// Site search (audit home-5): tiny, dependency-free, runs in the browser over a ~100-row index that the
// build writes to /data/search-<lang>.json (src/pages/data/search-[lang].json.js). Pure functions.
//
// - Accents are optional: "luong", "thue tncn", "phuong xa" match "Lương", "Thuế TNCN", "phường, xã".
// - A query word matches a whole word or the start of a word, never the middle ("tu" does not hit "thuế"),
//   which is what made the old substring search return junk for "tử vi" or "ô tô".
// - Title hits rank above alias hits, alias hits above description hits; a query found as a phrase ranks first.
// - Long questions may miss one word in three ("tính tiền điện tháng này" still finds Tính tiền điện).

/** Lower-case, strip Vietnamese accents, keep only letters and digits separated by single spaces. */
export function fold(s) {
  return String(s ?? '')
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Lower-case words with their accents kept, for visitors who do type accents. */
export const words = (s) => String(s ?? '').toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/**
 * Index rows are { u: url, i: icon, t: title, d: description, a: aliases }.
 * prepare() adds the folded copies once so every keystroke only does string lookups.
 */
export function prepare(rows) {
  return (rows || []).map((r, n) => ({
    ...r,
    n,
    T: ` ${fold(r.t)} `,
    A: ` ${fold(r.a)} `,
    D: ` ${fold(r.d)} `,
    R: ` ${words(`${r.t} ${r.a || ''} ${r.d || ''}`).join(' ')} `
  }));
}

const W_TITLE = 4;
const W_ALIAS = 3;
const W_DESC = 1;

// 3 = the whole word, 2 = the start of a word, 0 = no match. A single letter only counts as a word start
// when it is the word still being typed after other words ("phuong x…"), never on its own.
function hit(field, tok, typing = false) {
  if (field.includes(` ${tok} `)) return 3;
  if ((tok.length >= 2 || typing) && field.includes(` ${tok}`)) return 2;
  return 0;
}

/** Score of one prepared row for a query; 0 = not a match. */
export function scoreRow(row, query) {
  const phrase = fold(query);
  if (!phrase) return 0;
  const raws = words(query);
  const folded = raws.map(fold);
  // Each typed word once, with the accented form the visitor typed (if any).
  const toks = [...new Set(folded)].filter(Boolean).slice(0, 8).map((tok) => ({ tok, raw: raws[folded.indexOf(tok)] }));
  if (!toks.length) return 0;
  const allowedMisses = toks.length >= 3 ? Math.floor(toks.length / 3) : 0;
  let score = 0;
  let misses = 0;
  let strong = 0; // words found in the title or the aliases
  const lastTok = folded[folded.length - 1];
  for (const { tok, raw } of toks) {
    const typing = toks.length > 1 && tok === lastTok;
    const t = hit(row.T, tok, typing) * W_TITLE;
    const a = hit(row.A, tok, typing) * W_ALIAS;
    const d = hit(row.D, tok, typing) * W_DESC;
    let best = Math.max(t, a, d);
    if (!best) { misses++; continue; }
    if (t || a) strong++;
    // Typed with accents but the row only has another word with the same letters ("điện" vs "diện tích",
    // "lương" vs "dung lượng"): keep it as a weak match.
    if (raw !== tok && !row.R.includes(` ${raw}`)) best *= 0.4;
    score += best;
  }
  if (misses > allowedMisses || !strong) return 0;
  score -= misses * 4;
  if (toks.length > 1) {
    if (row.T.includes(` ${phrase}`)) score += 14;
    else if (row.A.includes(` ${phrase}`)) score += 11;
    else if (row.D.includes(` ${phrase}`)) score += 3;
  }
  return Math.max(score, 1);
}

/**
 * Best rows for a query, best first. Rows scoring under 60% of the best one are dropped so one good
 * answer is not followed by loosely related ones. Ties keep the index order (most wanted tools first).
 */
export function searchRows(prepared, query, limit = 8) {
  const scored = [];
  for (const row of prepared || []) {
    const s = scoreRow(row, query);
    if (s > 0) scored.push({ row, s });
  }
  if (!scored.length) return [];
  scored.sort((x, y) => y.s - x.s || x.row.n - y.row.n);
  const floor = scored[0].s * 0.6;
  return scored.filter((x) => x.s >= floor).slice(0, limit).map((x) => x.row);
}

/**
 * Build the index rows for one language. Kept here (pure) so the endpoint and the tests share it.
 * tools: registry entries already ordered most-wanted first; aliases: SEARCH_ALIASES; pages: SEARCH_PAGES;
 * records: extra record pages worth finding by name ({ title, url, toolTitle }), e.g. the 34 province pages.
 */
export function buildIndex({ tools = [], aliases = {}, pages = [], records = [], sections = [], lang = 'vi', toolUrl }) {
  const other = lang === 'en' ? 'vi' : 'en';
  const rows = [];
  for (const tl of tools) {
    const al = aliases[tl.id] || {};
    rows.push({
      u: toolUrl(tl, lang),
      i: tl.icon,
      t: tl.title[lang],
      d: tl.desc?.[lang] || '',
      // The other language's title and aliases are searchable too (an English query on the Vietnamese site).
      a: [tl.seo?.[lang], al[lang], String(tl.slug?.[lang] || '').replace(/-/g, ' '), tl.title[other], al[other]].filter(Boolean).join(', ')
    });
  }
  for (const s of sections) rows.push({ u: s.url, i: s.icon, t: s.title, d: s.desc || '', a: s.alias || '' });
  for (const p of pages) if (!p.lang || p.lang === lang) rows.push({ u: p.href, i: p.icon, t: p.title, d: p.desc || '', a: p.alias || '' });
  for (const r of records) rows.push({ u: r.url, i: r.icon || '📄', t: r.title, d: r.desc || '', a: r.alias || '' });
  return rows;
}
