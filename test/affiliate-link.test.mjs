import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAffiliateLink, pickPrefix } from '../src/lib/affiliate-link.js';

const V6 = 'https://go.isclix.com/deep_link/v6/7102804567469033199/6822308958202075636?sub4=oneatweb&url_enc=';

test('url_enc prefix reproduces the live VPBank Accesstrade link exactly', () => {
  assert.equal(
    buildAffiliateLink('https://vayonline.vpbank.com.vn/', V6),
    'https://go.isclix.com/deep_link/v6/7102804567469033199/6822308958202075636?sub4=oneatweb&url_enc=aHR0cHM6Ly92YXlvbmxpbmUudnBiYW5rLmNvbS52bi8%3D'
  );
});

test('url_enc payload decodes back to the destination (incl. query string)', () => {
  const dest = 'https://shopee.vn/search?keyword=can%20dien%20tu%20do%20mo';
  const out = buildAffiliateLink(dest, V6);
  const enc = new URL(out).searchParams.get('url_enc');
  assert.equal(Buffer.from(enc, 'base64').toString('utf8'), dest);
});

test('legacy url= prefix uses plain URI encoding; empty prefix keeps the original link', () => {
  assert.equal(buildAffiliateLink('https://tiki.vn/a?b=1', 'https://go.isclix.com/deep_link/123?url='),
    'https://go.isclix.com/deep_link/123?url=https%3A%2F%2Ftiki.vn%2Fa%3Fb%3D1');
  assert.equal(buildAffiliateLink('https://tiki.vn/', ''), 'https://tiki.vn/');
  assert.equal(buildAffiliateLink('', V6), '#');
});

test('per-merchant prefix is chosen by hostname, never by a lookalike domain', () => {
  const map = { 'shopee.vn': 'S=', 'lazada.vn': '', 'tiki.vn': 'T=' };
  assert.equal(pickPrefix('https://shopee.vn/search?x=1', map, 'F='), 'S=');
  assert.equal(pickPrefix('https://m.tiki.vn/p', map, 'F='), 'T=');
  assert.equal(pickPrefix('https://www.lazada.vn/', map, 'F='), 'F=');
  assert.equal(pickPrefix('https://notshopee.vn/', map, ''), '');
  assert.equal(pickPrefix('not a url', map, 'F='), 'F=');
});
