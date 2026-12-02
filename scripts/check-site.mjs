#!/usr/bin/env node
/**
 * Post-build sanity check over dist/. Exits 1 on any problem so CI and the
 * drip-feed refuse to publish a broken site.
 * Checks: every tool + published record has a page; each page has a title,
 * one <h1>, a meta description; no "undefined"/"NaN"/"Infinity" in visible text;
 * no grid that makes the page wider than a phone; the export note is not a modal;
 * on address pages the lookup box comes before the ward table.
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
for (const sec of fs.readdirSync(PUBLISHED)) {
  const dir = path.join(PUBLISHED, sec);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    const rec = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const base = SECTION_SLUG[rec.section || sec]?.[rec.lang === 'en' ? 'en' : 'vi'];
    if (!base) { fail(f, `unknown section "${rec.section}"`); continue; }
    if (!fs.existsSync(path.join(DIST, base, `${rec.slug}.html`))) fail(f, 'no page built');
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

if (problems.length) {
  console.error(`✖ ${problems.length} problem(s):\n  ` + problems.slice(0, 50).join('\n  '));
  process.exit(1);
}
console.log(`✔ check-site: ${pages.length} pages OK`);
