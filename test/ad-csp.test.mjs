import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { adsEnabled, applyAdCsp } from '../scripts/ad-csp.mjs';

const HEADERS = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
const csp = (t) => t.match(/Content-Security-Policy:\s*(.+)/i)[1];
const dir = (c, name) => c.split(';').map((s) => s.trim()).find((d) => d.startsWith(name + ' '));

test('no ad configured → strict CSP left untouched', () => {
  assert.equal(adsEnabled({ smartLinkUrl: 'https://x', inContentAdHtml: '  ' }), false);
  assert.equal(applyAdCsp(HEADERS, {}), HEADERS);
});

test('an ad snippet opens scripts, iframes, images and beacons to https:', () => {
  const m = { inContentAdHtml: '<script src="https://pl1.profitableratecpm.com/a.js"></script>' };
  assert.equal(adsEnabled(m), true);
  const c = csp(applyAdCsp(HEADERS, m));
  assert.match(dir(c, 'script-src'), / https:/);
  assert.match(dir(c, 'script-src'), /'unsafe-eval'/);
  assert.match(dir(c, 'frame-src'), / https:/);
  assert.match(dir(c, 'img-src'), / https:/);
  assert.match(dir(c, 'connect-src'), / https:/);
  // Everything else keeps its strict value.
  assert.equal(dir(c, 'object-src'), "object-src 'none'");
  assert.equal(dir(c, 'frame-ancestors'), "frame-ancestors 'self'");
  // Only the CSP line changes.
  assert.equal(applyAdCsp(HEADERS, m).split('\n').length, HEADERS.split('\n').length);
});
