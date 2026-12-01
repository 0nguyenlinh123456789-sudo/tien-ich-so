// Old ward ⇄ new ward lookup over src/data/admin-units-2025.json (pure, no DOM, runs in Node and the browser).

const ALIAS = { hcm: 'ho chi minh', tphcm: 'ho chi minh', sg: 'ho chi minh', saigon: 'sai gon', hn: 'ha noi', dn: 'da nang', hp: 'hai phong', ct: 'can tho', brvt: 'ba ria vung tau', tt: 'thi tran' };
// "TP." / "TX." prefixes match no indexed word ("thanh pho" is stored as 2 words) and never narrow a search: drop them.
const DROP = new Set(['tp', 'tx']);

/** Lowercase, no diacritics, đ→d, punctuation → space, "q1"→"q 1", "01"→"1". */
export function norm(s) {
  return String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b([a-z]+)(\d+)\b/g, '$1 $2')
    .replace(/\b0+(\d)/g, '$1')
    .trim().replace(/\s+/g, ' ');
}

const tokens = (q) => norm(q).split(' ').filter((t) => t && !DROP.has(t)).flatMap((t) => (ALIAS[t] ? ALIAS[t].split(' ') : [t]));

// Numbers match whole words ("1" ≠ "12"); words match as prefixes ("p" → "phuong", "ben" → "ben").
const hit = (t, words) => (/^\d+$/.test(t) ? words.includes(t) : words.some((w) => w.startsWith(t)));

export function createIndex(data) {
  const prov = data.provinces.map(([name, short, code]) => ({ name, short, code }));
  const wards = data.wards.map(([name, p], i) => ({ i, name, province: prov[p], from: [] }));
  const districts = data.districts.map(([name, op]) => ({ name, oldProvince: data.oldProvinces[op] }));
  // wholeDistrict: island districts that had no communes and became a special zone as a whole.
  const old = data.old.map(([name, d, to], i) => ({ i, name, district: districts[d].name, oldProvince: districts[d].oldProvince, to: to.map((w) => wards[w]), split: to.length > 1, wholeDistrict: name === districts[d].name }));
  for (const o of old) for (const w of o.to) w.from.push(o);
  const words = (s) => norm(s).split(' ');
  const uniq = (s) => [...new Set(words(s))];
  // ctx: words a district/province part of a pasted address may match (old ward: old district, old and new province).
  for (const o of old) { o.own = words(o.name); o.all = words(`${o.name} ${o.district} ${o.oldProvince}`); o.ctx = uniq(`${o.district} ${o.oldProvince} ${o.to.map((w) => w.province.name).join(' ')}`); }
  for (const w of wards) { w.own = words(w.name); w.all = words(`${w.name} ${w.province.name}`); w.ctx = uniq(`${w.province.name} ${w.from.map((o) => `${o.district} ${o.oldProvince}`).join(' ')}`); }
  return { provinces: prov, wards, old };
}

const TYPE_WORDS = new Set(['phuong', 'p', 'xa', 'x', 'thi', 'tran', 'tt', 'dac', 'khu']);
const core = (ws) => ws.filter((w) => !TYPE_WORDS.has(w)).join(' ');

function rank(list, q, provinceCode) {
  const ts = tokens(q);
  if (!ts.length || ts.join('').length < 2) return [];
  const out = [];
  for (const x of list) {
    if (provinceCode && !(x.province ? x.province.code === provinceCode : x.to.some((w) => w.province.code === provinceCode))) continue;
    if (!ts.every((t) => hit(t, x.all))) continue;
    const inName = ts.filter((t) => hit(t, x.own));
    if (!inName.length) continue;
    const exact = core(x.own) === core(inName);
    out.push({ x, score: inName.length * 2 + (exact ? 5 : 0) });
  }
  return out.sort((a, b) => b.score - a.score || a.x.name.localeCompare(b.x.name, 'vi')).map((r) => r.x);
}

// ---- Full pasted addresses: "12 Lê Lợi, Tổ 5, P. Bến Nghé, Q.1, TP.HCM" ----
// Keywords are checked on the lower-cased text of a part. Plain (unaccented) forms count only when the
// part has no diacritics, so "Phương Mai" or "Xa lộ" typed with accents are not read as "phường" / "xã".
const KW = {
  ward: { marked: ['phường', 'xã', 'thị trấn', 'đặc khu', 'p', 'p.', 'x', 'x.', 'tt', 'tt.'], plain: ['phuong', 'xa', 'thi tran', 'dac khu'] },
  area: { marked: ['quận', 'huyện', 'thị xã', 'thành phố', 'tỉnh', 'q', 'q.', 'h', 'h.', 'tx', 'tx.', 'tp', 'tp.', 'tphcm'], plain: ['quan', 'huyen', 'thi xa', 'thanh pho', 'tinh'] }
};
// Parts that are a house number, hamlet, group or street (kept as the street line, never searched).
const NOISE = ['số', 'số nhà', 'so nha', 'tổ', 'tổ dân phố', 'to dan pho', 'tdp', 'khu phố', 'khu pho', 'kp', 'khóm', 'ấp', 'thôn', 'thon', 'xóm', 'xom', 'ngõ', 'ngách', 'ngach', 'hẻm', 'hem', 'kiệt', 'kiet', 'đường', 'lô', 'tòa', 'toà', 'block', 'chung cư', 'chung cu', 'căn hộ', 'can ho', 'km'];
const WARD_HEADS = [['thi', 'tran'], ['dac', 'khu'], ['phuong'], ['p'], ['xa'], ['x']];
const AREA_HEADS = [['thi', 'xa'], ['thanh', 'pho'], ['quan'], ['q'], ['huyen'], ['h'], ['tinh'], ['t']];

const lower = (s) => String(s).normalize('NFC').toLocaleLowerCase('vi');
const marked = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd') !== s;
const startsWord = (s, w) => s === w || (s.startsWith(w) && (w.endsWith('.') || /[\s\d.,/-]/.test(s[w.length])));

// 'ward' | 'area' | null for the words starting at i (1- or 2-word keywords).
function kwAt(ws, i, plain) {
  const one = ws[i], two = ws[i + 1] ? `${ws[i]} ${ws[i + 1]}` : '';
  for (const kind of ['ward', 'area']) {
    const list = plain ? [...KW[kind].marked, ...KW[kind].plain] : KW[kind].marked;
    if (list.includes(one) || (two && list.includes(two))) return kind;
  }
  return null;
}

// Comma parts, each split again before a ward/district/province keyword ("Phường 2 Quận 5" → 2 parts).
function segments(text) {
  const out = [];
  for (const part of String(text || '').normalize('NFC').split(/[,;\n]+/)) {
    const p = part.trim().replace(/(^|\s)(tp|tx|tt|p|q|x|h)\.(?=\S)/giu, '$1$2. ').replace(/(^|\s)(tp|tx|tt|p|q|x|h)(?=\d)/giu, '$1$2 ');
    const ws = p.split(/\s+/).filter(Boolean), lw = ws.map(lower), plain = !marked(lw.join(' '));
    let cur = [];
    ws.forEach((w, i) => { if (i && kwAt(lw, i, plain)) { out.push(cur.join(' ')); cur = []; } cur.push(w); });
    if (cur.length) out.push(cur.join(' '));
  }
  return out.filter(Boolean);
}

function kindOf(seg) {
  const l = lower(seg);
  const k = kwAt(l.split(/\s+/), 0, !marked(l));
  if (k) return k;
  if (/^\d/.test(l) || /^(so|to|ap|ngo|lo|khom)\s*\d/.test(l) || NOISE.some((w) => startsWord(l, w))) return 'noise';
  return 'plain';
}

const stripHead = (ts, heads) => {
  for (const h of heads) if (h.every((w, i) => ts[i] === w)) return { head: h.join(' '), rest: ts.slice(h.length) };
  return { head: '', rest: ts };
};

/**
 * Split a pasted address into the ward to search, the district/province parts that narrow it, and the
 * leading house number / street / hamlet parts. Returns candidates in the order they should be tried.
 */
export function parseAddress(text) {
  const segs = segments(text).map((s) => ({ s, k: kindOf(s) }));
  const wardAt = segs.findIndex((x) => x.k === 'ward');
  const at = wardAt >= 0 ? [wardAt] : segs.map((x, i) => (x.k === 'plain' ? i : -1)).filter((i) => i >= 0).slice(0, 3);
  return at.map((i) => {
    const { head, rest } = stripHead(tokens(segs[i].s), WARD_HEADS);
    const ctx = segs.slice(i + 1).filter((x) => x.k !== 'noise').map((x) => stripHead(tokens(x.s), AREA_HEADS).rest).filter((t) => t.length);
    return { name: rest, type: head, ctx, street: segs.slice(0, i).map((x) => x.s).join(', '), rest: segs.slice(i).map((x) => x.s).join(', ') };
  });
}

function rankParts(list, name, type, ctx, provinceCode) {
  if (!name.some((t) => t.length > 1 || /^\d+$/.test(t))) return [];
  const out = [];
  for (const x of list) {
    if (provinceCode && !(x.province ? x.province.code === provinceCode : x.to.some((w) => w.province.code === provinceCode))) continue;
    if (!name.every((t) => hit(t, x.own))) continue;
    if (!ctx.every((part) => part.every((t) => hit(t, x.ctx)))) continue;
    const exact = core(x.own) === core(name);
    const typed = type && x.own.join(' ').startsWith(type);
    out.push({ x, score: name.length * 2 + (exact ? 5 : 0) + (typed ? 2 : 0) });
  }
  return out.sort((a, b) => b.score - a.score || a.x.name.localeCompare(b.x.name, 'vi')).map((r) => r.x);
}

/**
 * Matches among former wards (with their new ward(s)) and among new wards (with what formed them).
 * Plain word search first; only when it finds nothing is the text read as a full address (street parts
 * removed, district/province parts dropped from the end one by one until something matches).
 * `street` is the house number / street line taken off the front, `rest` the searched part ('' when unused).
 */
export function lookup(index, query, { limit = 12, province = 0 } = {}) {
  const old = rank(index.old, query, province), current = rank(index.wards, query, province);
  if (old.length || current.length) return { old: old.slice(0, limit), current: current.slice(0, limit), street: '', rest: '' };
  // Every candidate is tried with all of its context before any candidate loses a part, so a street that is
  // also a ward name elsewhere ("Lê Lợi, Bến Thành, Quận 1") does not win over the ward the context confirms.
  const cands = parseAddress(query);
  const maxDrop = Math.max(0, ...cands.map((c) => c.ctx.length));
  for (let drop = 0; drop <= maxDrop; drop++) {
    for (const c of cands) {
      if (drop > c.ctx.length) continue;
      const ctx = c.ctx.slice(0, c.ctx.length - drop);
      const o = rankParts(index.old, c.name, c.type, ctx, province), w = rankParts(index.wards, c.name, c.type, ctx, province);
      if (o.length || w.length) return { old: o.slice(0, limit), current: w.slice(0, limit), street: c.street, rest: c.rest };
    }
  }
  return { old: [], current: [], street: '', rest: '' };
}

/** New wards of one province with the former wards that formed each, grouped by former district. */
export function provinceWards(index, code) {
  return index.wards.filter((w) => w.province.code === code).map((w) => {
    const groups = new Map();
    for (const o of w.from) {
      const key = `${o.district}|${o.oldProvince}`;
      if (!groups.has(key)) groups.set(key, { district: o.district, oldProvince: o.oldProvince, wards: [] });
      groups.get(key).wards.push({ name: o.name, partial: o.split, wholeDistrict: o.wholeDistrict });
    }
    return { name: w.name, groups: [...groups.values()] };
  });
}

export function provinceSlug(p) {
  return `phuong-xa-moi-sau-sap-nhap-${norm(p.short).replace(/ /g, '-')}`;
}
