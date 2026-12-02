// Search index, one small static file per language (/data/search-vi.json, /data/search-en.json).
// The header search box fetches it the first time it is opened, so no page carries the list inline.
import { TOOLS, SECTIONS, toolUrl, sectionUrl, recordUrl, toolPriority } from '../../data/tools.js';
import { SEARCH_ALIASES, SEARCH_PAGES } from '../../data/search-aliases.js';
import { buildIndex } from '../../lib/tool-search.js';
import { getAllRecords } from '../../lib/routes.js';
import { isNoindexRecord } from '../../lib/record-index.js';
import { MERGED } from '../../lib/provinces-2025.js';
import ADMIN from '../../data/admin-units-2025.json';

export function getStaticPaths() {
  return [{ params: { lang: 'vi' } }, { params: { lang: 'en' } }];
}

function rowsFor(lang) {
  const order = toolPriority(lang);
  const rank = (t) => {
    const i = order.indexOf(t.id);
    // Tools made for the other market go last.
    const off = (lang === 'en' && t.market === 'vn') || (lang === 'vi' && t.market === 'intl') ? 1000 : 0;
    return (i < 0 ? 500 : i) + off;
  };
  const tools = [...TOOLS].sort((a, b) => rank(a) - rank(b));
  const sections = Object.values(SECTIONS).map((s) => ({ url: sectionUrl(s.id, lang), icon: s.icon, title: s.name[lang], desc: s.desc[lang], alias: s.seo?.[lang] || '' }));

  const records = [];
  if (lang === 'vi') {
    const short = new Map(ADMIN.provinces.map(([, s, code]) => [code, s]));
    for (const r of getAllRecords()) {
      if (r.lang !== 'vi' || isNoindexRecord(r)) continue;
      if (r.tool === 'address') {
        const name = short.get(Number(r.params?.province));
        if (!name) continue;
        // Former provinces merged into this one: "Bình Dương" finds the TP. Hồ Chí Minh page.
        const merged = Object.entries(MERGED).find(([k]) => k.replace('TP. ', '') === name)?.[1] || [];
        const olds = merged.map((o) => o.replace('TP. ', '')).filter((o) => o !== name);
        records.push({ url: recordUrl(r), icon: '🗺️', title: `Phường, xã mới ${name}`, desc: olds.length ? `Gồm cả ${olds.join(', ')} cũ.` : 'Danh sách sau sáp nhập 2025.', alias: [...olds, 'sáp nhập', 'danh sách phường xã'].join(', ') });
      } else if (r.tool === 'forms') {
        records.push({ url: recordUrl(r), icon: '📝', title: String(r.title).split(' – ')[0], desc: 'Điền online, in ngay.', alias: '' });
      }
    }
  }
  return buildIndex({ tools, aliases: SEARCH_ALIASES, pages: SEARCH_PAGES, records, sections, lang, toolUrl });
}

export function GET({ params }) {
  const lang = params.lang === 'en' ? 'en' : 'vi';
  return new Response(JSON.stringify(rowsFor(lang)), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
