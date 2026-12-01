// Old ward ⇄ new ward lookup over src/data/admin-units-2025.json (pure, no DOM, runs in Node and the browser).

const ALIAS = { hcm: 'ho chi minh', tphcm: 'ho chi minh', sg: 'ho chi minh', saigon: 'sai gon', hn: 'ha noi', dn: 'da nang', hp: 'hai phong', ct: 'can tho', brvt: 'ba ria vung tau' };

/** Lowercase, no diacritics, đ→d, punctuation → space, "q1"→"q 1", "01"→"1". */
export function norm(s) {
  return String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b([a-z]+)(\d+)\b/g, '$1 $2')
    .replace(/\b0+(\d)/g, '$1')
    .trim().replace(/\s+/g, ' ');
}

const tokens = (q) => norm(q).split(' ').filter(Boolean).flatMap((t) => (ALIAS[t] ? ALIAS[t].split(' ') : [t]));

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
  for (const o of old) { o.own = words(o.name); o.all = words(`${o.name} ${o.district} ${o.oldProvince}`); }
  for (const w of wards) { w.own = words(w.name); w.all = words(`${w.name} ${w.province.name}`); }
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

/** Matches among former wards (with their new ward(s)) and among new wards (with what formed them). */
export function lookup(index, query, { limit = 12, province = 0 } = {}) {
  return { old: rank(index.old, query, province).slice(0, limit), current: rank(index.wards, query, province).slice(0, limit) };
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
