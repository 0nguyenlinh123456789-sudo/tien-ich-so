// scripts/check-site.mjs guards added for audit home-1 / mob-1 (page wider than a phone),
// home-3 (export note must not be a modal) and prog-address-1 (lookup above the ward table).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/check-site.mjs', import.meta.url));
const page = (body) => `<!doctype html><html><head><title>Trang thử nghiệm</title><meta name="description" content="Trang thử nghiệm cho check-site, đủ dài để qua kiểm tra." /></head><body><h1>Tiêu đề</h1>${body}</body></html>`;

function check(body) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-site-'));
  fs.mkdirSync(path.join(root, 'dist'));
  fs.mkdirSync(path.join(root, 'src', 'data', 'published'), { recursive: true });
  fs.writeFileSync(path.join(root, 'dist', 'index.html'), page(body));
  const r = spawnSync(process.execPath, [SCRIPT], { env: { ...process.env, CHECK_SITE_ROOT: root }, encoding: 'utf8' });
  fs.rmSync(root, { recursive: true, force: true });
  return { ok: r.status === 0, out: r.stdout + r.stderr };
}

const card = '<a class="group flex items-center gap-3"><span class="min-w-0 flex-1"><span class="block truncate">Chuột công thái học &amp; Bàn phím cơ làm việc</span></span></a>';

test('affiliate grid without a base column template fails (the 547px card on a 390px phone)', () => {
  const r = check(`<aside class="my-5 grid gap-3 sm:grid-cols-2">${card}</aside>`);
  assert.equal(r.ok, false);
  assert.match(r.out, /grid wider than a phone/);
});

test('grid-cols-1, or a min-w-0 grid child, passes', () => {
  assert.equal(check(`<aside class="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">${card}</aside>`).ok, true);
  assert.equal(check(`<div class="grid gap-3 sm:grid-cols-2"><a class="flex min-w-0 items-center"><span class="truncate">x</span></a></div>`).ok, true);
  assert.equal(check(`<div class="grid gap-3"><span class="truncate">x</span></div>`).ok, true);
  assert.equal(check(`<div class="grid gap-3"><p>wraps normally</p></div>`).ok, true);
});

test('whitespace-nowrap inside an auto grid also fails', () => {
  assert.equal(check(`<div class="grid gap-2"><div><b class="whitespace-nowrap">120.000.000 ₫</b></div></div>`).ok, false);
});

test('a full-screen #dl-gate modal fails; the corner note passes', () => {
  assert.equal(check('<div id="dl-gate" hidden class="fixed inset-0 z-[60] grid place-items-center">x</div>').ok, false);
  assert.equal(check('<div id="dl-gate" hidden role="status" class="fixed inset-x-4 bottom-4 z-50 max-w-sm">x</div>').ok, true);
});

test('address page: lookup above the ward table passes, below it fails', () => {
  const tool = '<div data-tool="address"><input data-q /></div>';
  const table = '<table class="data-table"><tbody><tr><td>Phường Sài Gòn</td></tr></tbody></table>';
  assert.equal(check(tool + table).ok, true);
  const r = check(table + tool);
  assert.equal(r.ok, false);
  assert.match(r.out, /address lookup sits below a table/);
});
