// Static path generation for the 4 sections × 2 languages.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTIONS, TOOLS, toolsIn, toolPriority } from '../data/tools.js';
import { isNoindexRecord, pickDiverse, nearestSiblings, toolPageRecords, vnToday } from './record-index.js';

// Resolve from the project root: inside the Vite SSR bundle import.meta.url points at dist/chunks,
// so a relative URL would miss the folder and the build would silently emit zero record pages.
const FROM_CWD = join(process.cwd(), 'src', 'data', 'published');
const FROM_URL = fileURLToPath(new URL('../data/published/', import.meta.url));
const PUBLISHED_DIR = existsSync(FROM_CWD) ? FROM_CWD : FROM_URL;
const TOOL_MAP = new Map(TOOLS.map((t) => [t.id, t]));

export function getAllRecords() {
  const g = /** @type {any} */ (globalThis);
  const now = Date.now();
  if (g.__PUBLISHED_RECORDS_CACHE__ && (now - (g.__PUBLISHED_RECORDS_TS__ || 0) < 10000)) {
    return g.__PUBLISHED_RECORDS_CACHE__;
  }

  const list = [];
  if (existsSync(PUBLISHED_DIR)) {
    for (const folder of readdirSync(PUBLISHED_DIR)) {
      const dir = join(PUBLISHED_DIR, folder);
      try {
        if (!statSync(dir).isDirectory()) continue;
      } catch {
        continue;
      }
      for (const file of readdirSync(dir)) {
        if (!file.endsWith('.json')) continue;
        try {
          const data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
          if (!data || !data.slug || !data.tool) continue;
          const tool = TOOL_MAP.get(data.tool);
          if (!tool) continue;
          list.push({
            ...data,
            lang: data.lang === 'en' ? 'en' : 'vi',
            section: data.section || (SECTIONS[folder] ? folder : tool.section)
          });
        } catch {
          /* ignore malformed JSON */
        }
      }
    }
  }

  list.sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  g.__PUBLISHED_RECORDS_CACHE__ = list;
  g.__PUBLISHED_RECORDS_TS__ = now;
  return list;
}

export function getSectionPaths(sectionId, lang) {
  const g = /** @type {any} */ (globalThis);
  const cacheKey = `${sectionId}:${lang}`;
  const now = Date.now();
  if (g.__SECTION_PATHS_CACHE__?.[cacheKey] && (now - (g.__SECTION_PATHS_TS__?.[cacheKey] || 0) < 10000)) {
    return g.__SECTION_PATHS_CACHE__[cacheKey];
  }

  const tools = toolsIn(sectionId);
  const toolSlugs = new Set(tools.map((t) => t.slug[lang]));
  const records = getAllRecords().filter((r) => r.section === sectionId && r.lang === lang && !toolSlugs.has(r.slug));

  // Group by tool for "related" links
  const byTool = {};
  records.forEach((r) => { (byTool[r.tool] ||= []).push(r); });

  const pick = (r) => ({ slug: r.slug, title: r.title, tool: r.tool, section: r.section, lang: r.lang });
  // Lists of pre-computed pages (audit home-11, prog-index-1): a few per family and per tool, tools taking
  // turns, instead of "the last 60 files by slug". Noindexed and date-expired records are never listed.
  const today = vnToday();
  const toolOrder = toolPriority(lang);
  // The 34 province pages get their own directory on the section page, so they stay out of this list.
  const forIndex = records.filter((r) => r.tool !== 'address');
  // A tool page links to EVERY live record of its tool (the first TOOL_EXAMPLES_VISIBLE openly, the rest inside a
  // collapsed block in SectionPage): with a cap of 24, 64 indexable record pages had no link from any tool or
  // section page. scripts/check-site.mjs fails the build if an indexable record is missing from its tool page.
  const toolList = (list) => toolPageRecords(list, { toolOrder, today });
  const paths = [
    { params: { slug: undefined }, props: { kind: 'index', sectionId, lang, popular: pickDiverse(forIndex, { limit: 32, perFamily: 2, perTool: 4, toolOrder, today }).map(pick) } },
    ...tools.map((tool) => ({
      params: { slug: tool.slug[lang] },
      props: { kind: 'tool', sectionId, lang, toolId: tool.id, popular: toolList(byTool[tool.id] || []).map(pick) }
    }))
  ];
  for (const r of records) {
    const related = nearestSiblings(r, byTool[r.tool], { limit: 8, today }).map(pick);
    paths.push({ params: { slug: r.slug }, props: { kind: 'record', sectionId, lang, toolId: r.tool, record: r, related, noindex: isNoindexRecord(r, today) } });
  }

  g.__SECTION_PATHS_CACHE__ ||= {};
  g.__SECTION_PATHS_TS__ ||= {};
  g.__SECTION_PATHS_CACHE__[cacheKey] = paths;
  g.__SECTION_PATHS_TS__[cacheKey] = now;
  return paths;
}
