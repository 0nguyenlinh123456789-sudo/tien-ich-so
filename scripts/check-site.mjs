#!/usr/bin/env node
/**
 * Post-build sanity check over dist/. Exits 1 on any problem so CI and the
 * drip-feed refuse to publish a broken site.
 * Checks: every tool + published record has a page; each page has a title,
 * one <h1>, a meta description; no "undefined"/"NaN"/"Infinity" in visible text;
 * no grid that makes the page wider than a phone; the export note is not a modal;
 * on address pages the lookup box comes before the ward table.
 * Wave 2 (p9): noindex pages are not in the sitemap; affiliate blocks carry a visible "Tài trợ" tag; the
 * sticky header is one row; only career pages suggest Portfolio as a next step; no unused font weight ships.
 * Wave 2 review: every indexable record page is linked from its own tool page (no orphan pages).
 * CHECK_SITE_ROOT=<dir> points the check at another root (used by test/check-site.test.mjs).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.CHECK_SITE_ROOT
  ? path.resolve(process.env.CHECK_SITE_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PUBLISHED = path.join(ROOT, 'src', 'data', 'published');
const SECTION_SLUG = {
  finance: { vi: 'tai-chinh', en: 'en/finance' },
  destiny: { vi: 'van-menh', en: 'en/destiny' },
  tools: { vi: 'cong-cu', en: 'en/tools' },
  life: { vi: 'doi-song', en: 'en/life' }
};

const problems = [];
const fail = (page, msg) => problems.push(`${page}: ${msg}`);

if (!fs.existsSync(DIST)) { console.error('dist/ missing – run `npm run build` first.'); process.exit(1); }

// Sideways scroll on phones (audit home-1 / mob-1). A `grid` with no base `grid-cols-*` has one implicit
// `auto` column, and an `auto` track grows to the widest nowrap text inside it (`truncate`,
// `whitespace-nowrap`): the page turns 560–920px wide on a 360px screen and fixed/sticky UI drifts
// off-screen. Base `grid-cols-1` (= minmax(0,1fr)) fixes it, and so does a grid child with `min-w-0`
// or overflow hidden. Returns the class list of the offending grid, or null.
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const SHIELDS = ['min-w-0', 'truncate', 'overflow-hidden', 'overflow-auto', 'overflow-x-auto', 'overflow-x-hidden', 'overflow-clip'];
function phoneOverflowGrid(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ' ');
  const tagRe = /<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  const open = [];
  for (let m; (m = tagRe.exec(body)); ) {
    const [, close, rawTag, attrs] = m;
    const tag = rawTag.toLowerCase();
    if (close) {
      const i = open.map((o) => o.tag).lastIndexOf(tag);
      if (i >= 0) open.length = i;
      continue;
    }
    const cls = (attrs.match(/\sclass="([^"]*)"/) || [])[1] || '';
    const tokens = cls.split(/\s+/);
    const parent = open[open.length - 1];
    const el = {
      tag,
      cls,
      autoGrid: tokens.includes('grid') && !tokens.some((t) => t.startsWith('grid-cols-')),
      shield: Boolean(parent?.autoGrid) && tokens.some((t) => SHIELDS.includes(t))
    };
    if (tokens.includes('truncate') || tokens.includes('whitespace-nowrap')) {
      for (const o of [el, ...open.slice().reverse()]) {
        if (o.shield) break;
        if (o.autoGrid && o !== el) return o.cls;
      }
    }
    if (!VOID_TAGS.has(tag) && !attrs.trim().endsWith('/')) open.push(el);
  }
  return null;
}

// 1) Every published record must have produced a page.
const builtRecords = [];
// lang:toolId → hrefs on that tool's own page (the page carrying data-tool-examples="<toolId>"), filled in step 2.
const toolPageLinks = new Map();
for (const sec of fs.readdirSync(PUBLISHED)) {
  const dir = path.join(PUBLISHED, sec);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    const rec = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const base = SECTION_SLUG[rec.section || sec]?.[rec.lang === 'en' ? 'en' : 'vi'];
    if (!base) { fail(f, `unknown section "${rec.section}"`); continue; }
    if (!fs.existsSync(path.join(DIST, base, `${rec.slug}.html`))) fail(f, 'no page built');
    else builtRecords.push({ file: f, tool: rec.tool, lang: rec.lang === 'en' ? 'en' : 'vi', href: `/${base}/${rec.slug}`, page: path.join(DIST, base, `${rec.slug}.html`) });
  }
}

// Sitemap text (all sitemap-*.xml files), used to check that noindex pages are not listed.
const sitemap = fs.readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => fs.readFileSync(path.join(DIST, f), 'utf8')).join('\n');

// Font payload (audit mob-8): weight 500 was dropped, so no stylesheet may reference its files again.
const ASTRO = path.join(DIST, '_astro');
if (fs.existsSync(ASTRO)) {
  for (const f of fs.readdirSync(ASTRO)) {
    if (f.endsWith('.css') && /be-vietnam-pro-[a-z]+-500-normal/.test(fs.readFileSync(path.join(ASTRO, f), 'utf8'))) fail(`_astro/${f}`, 'ships the Be Vietnam Pro 500 weight again (see src/styles/fonts.css)');
  }
}

// 2) Inspect every HTML page.
const pages = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.html')) pages.push(p);
  }
})(DIST);

for (const p of pages) {
  const rel = path.relative(DIST, p).replace(/\\/g, '/');
  if (rel.startsWith('google') ) continue; // search-console verification file
  const html = fs.readFileSync(p, 'utf8');
  const examplesOf = (html.match(/data-tool-examples="([^"]+)"/) || [])[1];
  if (examplesOf) toolPageLinks.set(`${rel.startsWith('en/') ? 'en' : 'vi'}:${examplesOf}`, new Set([...html.matchAll(/<a\s[^>]*href="([^"#?]+)"/g)].map((m) => m[1])));
  if (!/<title>[^<]{5,}<\/title>/.test(html)) fail(rel, 'missing title');
  if (!/<meta name="description" content="[^"]{20,}"/.test(html)) fail(rel, 'missing/short description');
  // Canonical/hreflang must be the clean URL: .html URLs 307-redirect and block indexing.
  if (/<link rel="(canonical|alternate)"[^>]*href="[^"]*\.html"/.test(html)) fail(rel, 'canonical/hreflang points at a .html URL');
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(rel, 'expected exactly one <h1>');
  // Visible text only: drop scripts, styles and tags.
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  const bad = text.match(/\b(undefined|NaN|Infinity)\b/);
  if (bad) fail(rel, `visible "${bad[1]}"`);
  const wide = phoneOverflowGrid(html);
  if (wide) fail(rel, `grid wider than a phone, add grid-cols-1: class="${wide}"`);
  // Exports never wait behind a modal (audit home-3): the support note is a small corner toast.
  if (/<div[^>]*id="dl-gate"[^>]*class="[^"]*\binset-0\b/.test(html)) fail(rel, '#dl-gate is a full-screen modal');
  // Audit prog-index-1: a noindex page (flagged record, or a lunar / good-day page whose date has passed) is not in the sitemap.
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (canonical && sitemap && /<meta name="robots" content="noindex/.test(html) && sitemap.includes(`<loc>${canonical}</loc>`)) fail(rel, 'noindex page is listed in the sitemap');
  // Audit home-9: affiliate cards carry a visible "Tài trợ" tag, as the policy pages promise.
  for (const m of html.matchAll(/<aside[^>]*data-sponsored[^>]*>([\s\S]*?)<\/aside>/g)) {
    if (!/class="sponsor-tag"/.test(m[1])) fail(rel, 'affiliate block without a visible sponsor tag');
  }
  // Audit mob-10: the sticky header is a single row; the section chips live outside it.
  const head = (html.match(/<header[^>]*data-site-header[^>]*>([\s\S]*?)<\/header>/) || [])[1];
  if (head && /<nav[^>]*class="[^"]*md:hidden/.test(head)) fail(rel, 'sticky header has a second (mobile) row');
  // Audit home-8 / cross-1: only the career pages (/cong-cu, /en/tools) may suggest Portfolio as a next step.
  if (/data-next="portfolio"/.test(html) && !/^(cong-cu|en\/tools)\//.test(rel)) fail(rel, 'Portfolio suggested as a next step outside the career tools');
  // Address pages (audit prog-address-1): the lookup box comes before the long ward table.
  const addrAt = html.indexOf('data-tool="address"');
  const tableAt = html.indexOf('<table');
  if (addrAt > -1 && tableAt > -1 && tableAt < addrAt) fail(rel, 'address lookup sits below a table');
  // Address record pages: the ward table follows the lookup, and the province directory comes after the table.
  if (html.includes('data-addr-directory')) {
    const wardAt = html.indexOf('data-ward-table');
    if (!html.includes('data-addr-record')) fail(rel, 'address record page lost the data-addr-record hook');
    if (wardAt > -1 && (wardAt < addrAt || wardAt > html.indexOf('data-addr-directory'))) fail(rel, 'ward table is not between the lookup and the province directory');
  }
}

// 3) No orphan record pages (wave 2 review): every indexable record page (no robots noindex) must be linked from
// the page of its own tool. Tool pages used to list only 24 records, leaving the rest without any internal link.
for (const r of builtRecords) {
  if (/<meta name="robots" content="noindex/.test(fs.readFileSync(r.page, 'utf8'))) continue;
  const links = toolPageLinks.get(`${r.lang}:${r.tool}`);
  if (!links) fail(r.file, `no ${r.lang} tool page lists examples for tool "${r.tool}"`);
  else if (!links.has(r.href)) fail(r.file, `indexable record page ${r.href} is not linked from its tool page`);
}

if (problems.length) {
  console.error(`✖ ${problems.length} problem(s):\n  ` + problems.slice(0, 50).join('\n  '));
  process.exit(1);
}
console.log(`✔ check-site: ${pages.length} pages OK`);
