// Audit home-9: offers that cannot earn (plain marketplace links, no deep-link prefix) are not shown.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { canEarn, earningOffers } from '../src/lib/sponsor-filter.js';

const cfg = JSON.parse(fs.readFileSync(new URL('../src/config/monetization.json', import.meta.url), 'utf8'));
const PREFIX = 'https://go.isclix.com/deep_link/v6/1/2?sub4=oneatweb&url_enc=';

test('wrapped offer earns only when its merchant has a deep-link prefix', () => {
  const offer = { url: 'https://shopee.vn/search?keyword=lich%20bloc%202027' };
  assert.equal(canEarn(offer, { accesstradeDeepLinkPrefixes: { 'shopee.vn': '' } }), false);
  assert.equal(canEarn(offer, { accesstradeDeepLinkPrefixes: { 'shopee.vn': PREFIX } }), true);
  assert.equal(canEarn(offer, { accesstradeDeepLinkPrefixes: { 'lazada.vn': PREFIX } }), false);
  assert.equal(canEarn(offer, { accesstradeDeepLinkPrefix: PREFIX }), true);
  assert.equal(canEarn({ url: 'https://www.lazada.vn/' }, { accesstradeDeepLinkPrefixes: { 'lazada.vn': PREFIX } }), true);
});

test('unwrapped offer: a tracked deep link earns, a bare marketplace URL does not', () => {
  assert.equal(canEarn({ url: 'https://go.isclix.com/deep_link/v6/1/2?sub4=oneatweb&url_enc=aHR0cHM6Ly9leGFtcGxlLmNvbS8%3D', wrapWithAccesstrade: false }), true);
  assert.equal(canEarn({ url: 'https://www.amazon.com/s?k=smart+body+fat+scale', wrapWithAccesstrade: false }), false);
  assert.equal(canEarn({ url: 'https://www.amazon.com/s?k=smart+body+fat+scale&tag=mysite-20', wrapWithAccesstrade: false }), true);
  assert.equal(canEarn({ url: 'https://partner.example.com/ref/abc', wrapWithAccesstrade: false }), true);
});

test('missing or malformed URL never earns', () => {
  assert.equal(canEarn({ url: '' }, cfg), false);
  assert.equal(canEarn({ url: 'not a url', wrapWithAccesstrade: false }, cfg), false);
  assert.equal(canEarn(null, cfg), false);
  assert.deepEqual(earningOffers(null, cfg), []);
});

test('current monetization.json: only offers with real tracking are kept, in their original order', () => {
  const kept = earningOffers(cfg.topAffiliateOffers, cfg);
  for (const o of kept) {
    const tracked = o.wrapWithAccesstrade === false ? !/(shopee|lazada|tiki|amazon)\./.test(new URL(o.url).hostname) || /[?&]tag=/.test(o.url) : true;
    assert.ok(tracked, `${o.id} is shown but cannot earn`);
  }
  const prefixes = Object.values(cfg.accesstradeDeepLinkPrefixes || {}).some((p) => String(p).trim()) || String(cfg.accesstradeDeepLinkPrefix || '').trim();
  if (!prefixes) assert.ok(!kept.some((o) => o.wrapWithAccesstrade !== false), 'wrapped offers are shown although no deep-link prefix is configured');
  assert.deepEqual(kept.map((o) => o.id), cfg.topAffiliateOffers.filter((o) => kept.includes(o)).map((o) => o.id));
});
