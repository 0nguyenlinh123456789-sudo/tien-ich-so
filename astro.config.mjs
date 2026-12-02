// @ts-check
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { applyAdCsp } from './scripts/ad-csp.mjs';
import { isNoindexRecord } from './src/lib/record-index.js';

const site = JSON.parse(readFileSync(new URL('./src/config/site.json', import.meta.url), 'utf8'));
const monetization = JSON.parse(readFileSync(new URL('./src/config/monetization.json', import.meta.url), 'utf8'));

// Ads only render if the CSP lets their scripts/iframes load: rewrite dist/_headers from monetization.json.
const adCsp = {
  name: 'ad-csp',
  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const file = fileURLToPath(new URL('_headers', dir));
      if (!existsSync(file)) return;
      const before = readFileSync(file, 'utf8');
      const after = applyAdCsp(before, monetization);
      if (after !== before) { writeFileSync(file, after); logger.info('ad snippets configured → CSP opened for ad networks'); }
    }
  }
};

// Sitemap <lastmod>: published records use their own publishedAt (written by scripts/drip-feed.js);
// every other page (tools, sections, static pages) gets the build date.
// Section slugs mirror SECTIONS in src/data/tools.js (kept inline so the config does not import app code).
const SECTION_SLUG = {
  life: { vi: 'doi-song', en: 'life' },
  finance: { vi: 'tai-chinh', en: 'finance' },
  destiny: { vi: 'van-menh', en: 'destiny' },
  tools: { vi: 'cong-cu', en: 'tools' }
};
const BUILD_DATE = new Date().toISOString();
const RECORD_LASTMOD = new Map();
// Record pages kept out of the sitemap: "noindex": true in the record JSON, or a lunar / good-day page whose
// date has passed (same rule as the robots meta, see src/lib/record-index.js).
const NOINDEX_PATHS = new Set();
const PUBLISHED = fileURLToPath(new URL('./src/data/published/', import.meta.url));
const IS_BUILD = process.argv.includes('build');
for (const dir of IS_BUILD ? readdirSync(PUBLISHED) : []) {
  const full = join(PUBLISHED, dir);
  if (!statSync(full).isDirectory()) continue;
  for (const f of readdirSync(full)) {
    if (!f.endsWith('.json')) continue;
    try {
      const rec = JSON.parse(readFileSync(join(full, f), 'utf8'));
      const lang = rec.lang === 'en' ? 'en' : 'vi';
      const sec = SECTION_SLUG[rec.section || dir]?.[lang];
      const date = rec.publishedAt ? new Date(rec.publishedAt) : null;
      if (!sec || !rec.slug) continue;
      const url = `${lang === 'en' ? '/en' : ''}/${sec}/${rec.slug}`;
      if (isNoindexRecord(rec)) NOINDEX_PATHS.add(url);
      if (!date || Number.isNaN(+date)) continue;
      RECORD_LASTMOD.set(url, date.toISOString());
    } catch { /* malformed record: falls back to build date */ }
  }
}
const cleanPath = (url) => new URL(url).pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';

// 100% static output – no SSR adapter needed for Cloudflare Pages.
// build.format 'file' => /tai-chinh/tinh-luong-gross-net.html, served by Cloudflare Pages at the clean URL (no trailing slash).
export default defineConfig({
  site: site.siteUrl,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    adCsp,
    sitemap({
      entryLimit: 40000,
      filter: (page) => !page.includes('/404') && !NOINDEX_PATHS.has(cleanPath(page)),
      serialize: (item) => ({ ...item, lastmod: RECORD_LASTMOD.get(cleanPath(item.url)) || BUILD_DATE })
    })
  ],
  vite: {
    plugins: [tailwindcss()],
    server: {
      watch: {
        ignored: ['**/data-backlog/**', '**/src/data/published/**']
      }
    }
  }
});
