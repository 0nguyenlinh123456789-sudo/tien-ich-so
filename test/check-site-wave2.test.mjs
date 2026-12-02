// scripts/check-site.mjs guards added in wave 2 (p9): noindex pages stay out of the sitemap (prog-index-1),
// affiliate blocks show a sponsor tag (home-9), the sticky header is one row (mob-10), Portfolio is a next
// step only on career pages (home-8), and the dropped font weight does not come back (mob-8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/check-site.mjs', import.meta.url));
const SITE = 'https://example.test';
const page = (body, head = '') => `<!doctype html><html><head><title>Trang thử nghiệm</title><meta name="description" content="Trang thử nghiệm cho check-site, đủ dài để qua kiểm tra." />${head}</head><body><h1>Tiêu đề</h1>${body}</body></html>`;

function check(files, extra = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-site-w2-'));
  fs.mkdirSync(path.join(root, 'src', 'data', 'published'), { recursive: true });
  for (const [rel, text] of Object.entries({ ...files, ...extra })) {
    const p = path.join(root, 'dist', rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  }
  const r = spawnSync(process.execPath, [SCRIPT], { env: { ...process.env, CHECK_SITE_ROOT: root }, encoding: 'utf8' });
  fs.rmSync(root, { recursive: true, force: true });
  return { ok: r.status === 0, out: r.stdout + r.stderr };
}

test('a noindex page listed in the sitemap fails; unlisted, or indexable and listed, passes', () => {
  const url = `${SITE}/van-menh/ngay-tot-thang-10-nam-2026`;
  const head = (noindex) => `<link rel="canonical" href="${url}">${noindex ? '<meta name="robots" content="noindex,follow">' : ''}`;
  const sitemap = (listed) => ({ 'sitemap-0.xml': `<urlset>${listed ? `<url><loc>${url}</loc></url>` : ''}<url><loc>${SITE}/</loc></url></urlset>` });
  const bad = check({ 'van-menh/ngay-tot-thang-10-nam-2026.html': page('', head(true)) }, sitemap(true));
  assert.equal(bad.ok, false);
  assert.match(bad.out, /noindex page is listed in the sitemap/);
  assert.equal(check({ 'van-menh/ngay-tot-thang-10-nam-2026.html': page('', head(true)) }, sitemap(false)).ok, true);
  assert.equal(check({ 'van-menh/ngay-tot-thang-10-nam-2026.html': page('', head(false)) }, sitemap(true)).ok, true);
});

test('affiliate block needs a visible sponsor tag', () => {
  const card = '<div class="grid grid-cols-1"><a rel="sponsored noopener nofollow" href="https://go.isclix.com/x">Mở tài khoản</a></div>';
  const bad = check({ 'index.html': page(`<aside class="my-5" aria-label="Tài trợ" data-sponsored>${card}</aside>`) });
  assert.equal(bad.ok, false);
  assert.match(bad.out, /without a visible sponsor tag/);
  assert.equal(check({ 'index.html': page(`<aside class="my-5" data-sponsored><span class="sponsor-tag">Tài trợ</span>${card}</aside>`) }).ok, true);
});

test('a second, phone-only row inside the sticky header fails', () => {
  const row = '<div class="flex items-center"><a href="/">Tiện Ích Số</a></div>';
  const chips = '<nav class="flex overflow-x-auto md:hidden"><a href="/doi-song">Đời sống</a></nav>';
  assert.equal(check({ 'index.html': page(`<header class="sticky top-0" data-site-header>${row}${chips}</header>`) }).ok, false);
  assert.equal(check({ 'index.html': page(`<header class="sticky top-0" data-site-header>${row}</header>${chips}`) }).ok, true);
});

test('Portfolio as a next step: allowed under /cong-cu and /en/tools only', () => {
  const next = '<section data-next-steps><a href="/cong-cu/tao-portfolio-online" data-next="portfolio">Portfolio</a></section>';
  const bad = check({ 'tai-chinh/tinh-lai-vay.html': page(next) });
  assert.equal(bad.ok, false);
  assert.match(bad.out, /Portfolio suggested as a next step/);
  assert.equal(check({ 'cong-cu/tao-cv-hop-dong-mau.html': page(next) }).ok, true);
  assert.equal(check({ 'en/tools/cv-builder.html': page(next) }).ok, true);
});

test('a stylesheet that references the removed 500 weight fails', () => {
  const css = (w) => `@font-face{font-family:Be Vietnam Pro;font-weight:${w};src:url(/_astro/be-vietnam-pro-latin-${w}-normal.abc.woff2)}`;
  const bad = check({ 'index.html': page('') }, { '_astro/Layout.css': css(500) });
  assert.equal(bad.ok, false);
  assert.match(bad.out, /500 weight/);
  assert.equal(check({ 'index.html': page('') }, { '_astro/Layout.css': css(400) + css(600) + css(700) }).ok, true);
});
