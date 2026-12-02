// Audit prog-index-1 + home-11: which record pages stay out of the index, and which ones the lists show.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vnToday, recordEndDate, isExpiredRecord, isNoindexRecord, recordFamily, spread, pickDiverse, nearestSiblings } from '../src/lib/record-index.js';

const rec = (tool, slug, params = {}, extra = {}) => ({ tool, slug, title: slug, params, ...extra });

test('vnToday uses Việt Nam time (UTC+7), not the build machine clock', () => {
  assert.equal(vnToday(new Date('2026-12-01T16:59:00Z')), '2026-12-01');
  assert.equal(vnToday(new Date('2026-12-01T17:00:00Z')), '2026-12-02');
});

test('recordEndDate: lunar day {d,m,y}, lunar month {m,y}, good-day month {month,year}; other tools are not date-bound', () => {
  assert.equal(recordEndDate(rec('lunar', 'lich-am-ngay-1-thang-11-nam-2026', { d: 1, m: 11, y: 2026 })), '2026-11-01');
  assert.equal(recordEndDate(rec('lunar', 'lich-am-thang-2-nam-2028', { m: 2, y: 2028 })), '2028-02-29');
  assert.equal(recordEndDate(rec('goodday', 'ngay-tot-thang-10-nam-2026', { month: 10, year: 2026, purpose: 'general' })), '2026-10-31');
  assert.equal(recordEndDate(rec('retireage', 'nam-sinh-1965-nghi-huu-nam-nao', { sex: 'male', year: 1965 })), null);
  assert.equal(recordEndDate(rec('lunar', 'x', { m: 13, y: 2026 })), null);
  assert.equal(recordEndDate(rec('lunar', 'x', {})), null);
});

test('a date-bound record expires the day after its date; the current month and today stay indexed', () => {
  const today = '2026-12-02';
  assert.equal(isExpiredRecord(rec('lunar', 'a', { d: 1, m: 12, y: 2026 }), today), true);
  assert.equal(isExpiredRecord(rec('lunar', 'a', { d: 2, m: 12, y: 2026 }), today), false);
  assert.equal(isExpiredRecord(rec('lunar', 'a', { m: 12, y: 2026 }), today), false);
  assert.equal(isExpiredRecord(rec('lunar', 'a', { m: 11, y: 2026 }), today), true);
  assert.equal(isExpiredRecord(rec('goodday', 'a', { month: 11, year: 2026 }), today), true);
  assert.equal(isExpiredRecord(rec('goodday', 'a', { month: 1, year: 2027 }), today), false);
  assert.equal(isExpiredRecord(rec('salary', 'a', { year: 2020, month: 1 }), today), false);
});

test('"noindex": true in the record JSON noindexes it; nothing else does', () => {
  assert.equal(isNoindexRecord(rec('water', 'a', {}, { noindex: true }), '2026-12-02'), true);
  assert.equal(isNoindexRecord(rec('water', 'a', {}, { noindex: 'true' }), '2026-12-02'), false);
  assert.equal(isNoindexRecord(rec('water', 'a', {}), '2026-12-02'), false);
  assert.equal(isNoindexRecord(rec('goodday', 'a', { month: 10, year: 2026 }), '2026-12-02'), true);
});

test('no published record carries the noindex flag yet (the owner has not chosen which thin pages to hide)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('../src/data/published/', import.meta.url));
  let flagged = 0;
  for (const dir of fs.readdirSync(root)) {
    const full = path.join(root, dir);
    if (!fs.statSync(full).isDirectory()) continue;
    for (const f of fs.readdirSync(full)) if (f.endsWith('.json') && JSON.parse(fs.readFileSync(path.join(full, f), 'utf8')).noindex) flagged++;
  }
  assert.equal(flagged, 0);
});

test('recordFamily groups records that differ only in numbers', () => {
  assert.equal(recordFamily(rec('water', 'tien-nuoc-ha-noi-10-m3')), recordFamily(rec('water', 'tien-nuoc-ha-noi-25-m3')));
  assert.notEqual(recordFamily(rec('water', 'tien-nuoc-ha-noi-10-m3')), recordFamily(rec('water', 'tien-nuoc-tphcm-4-nguoi-10-m3')));
});

test('spread takes the middle of equal slices, not the extremes', () => {
  assert.deepEqual(spread([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 2), [3, 8]);
  assert.deepEqual(spread([1, 2, 3, 4, 5], 1), [3]);
  assert.deepEqual(spread([1, 2], 5), [1, 2]);
  assert.deepEqual(spread([1, 2, 3], 0), []);
});

test('pickDiverse: tools take turns, at most perFamily per family and perTool per tool, natural number order', () => {
  const water = [5, 8, 10, 12, 15, 18, 20, 25, 30, 40, 50, 60].map((n) => rec('water', `tien-nuoc-ha-noi-${n}-m3`, { m3: n }));
  const hcm = [10, 15, 20, 25, 30].map((n) => rec('water', `tien-nuoc-tphcm-4-nguoi-${n}-m3`, { m3: n }));
  const elec = [50, 100, 200].map((n) => rec('electric', `tien-dien-${n}-kwh-bao-nhieu-tien`, { kwh: n }));
  const out = pickDiverse([...water, ...hcm, ...elec], { limit: 20, perFamily: 2, perTool: 3, toolOrder: ['electric', 'water'], today: '2026-12-02' });
  const slugs = out.map((r) => r.slug);
  assert.equal(slugs[0], 'tien-dien-50-kwh-bao-nhieu-tien'); // electric leads (toolOrder), water follows
  assert.equal(out[1].tool, 'water');
  assert.equal(out.filter((r) => r.tool === 'water').length, 3);
  assert.equal(out.filter((r) => r.slug.startsWith('tien-nuoc-ha-noi')).length <= 2, true);
  assert.ok(slugs.includes('tien-nuoc-ha-noi-12-m3')); // 25% point of 5..60 in numeric order, not "10" by alphabet
  assert.equal(new Set(slugs).size, slugs.length);
});

test('pickDiverse never returns expired or noindexed records; date-bound families show the nearest dates first', () => {
  const days = [28, 29, 30].map((d) => rec('lunar', `lich-am-ngay-${d}-thang-11-nam-2026`, { d, m: 11, y: 2026 }))
    .concat([2, 3, 20].map((d) => rec('lunar', `lich-am-ngay-${d}-thang-12-nam-2026`, { d, m: 12, y: 2026 })));
  const hidden = rec('water', 'tien-nuoc-ha-noi-10-m3', {}, { noindex: true });
  const out = pickDiverse([...days.reverse(), hidden], { limit: 10, perFamily: 2, perTool: 4, today: '2026-12-02' });
  assert.deepEqual(out.map((r) => r.slug), ['lich-am-ngay-2-thang-12-nam-2026', 'lich-am-ngay-3-thang-12-nam-2026']);
});

test('nearestSiblings: numeric neighbours of the same family first, expired ones skipped', () => {
  const list = [5, 8, 10, 12, 15, 18, 20].map((n) => rec('water', `tien-nuoc-ha-noi-${n}-m3`));
  const other = rec('water', 'tien-nuoc-tphcm-4-nguoi-10-m3');
  const out = nearestSiblings(list[3], [...list, other], { limit: 4, today: '2026-12-02' });
  assert.deepEqual(out.map((r) => r.slug), ['tien-nuoc-ha-noi-15-m3', 'tien-nuoc-ha-noi-10-m3', 'tien-nuoc-ha-noi-18-m3', 'tien-nuoc-ha-noi-8-m3']);
  const lunar = [1, 2, 3, 4].map((d) => rec('lunar', `lich-am-ngay-${d}-thang-12-nam-2026`, { d, m: 12, y: 2026 }));
  // The page being viewed is itself expired, but it still finds its live neighbours.
  assert.deepEqual(nearestSiblings(lunar[0], lunar, { limit: 8, today: '2026-12-03' }).map((r) => r.slug), ['lich-am-ngay-3-thang-12-nam-2026', 'lich-am-ngay-4-thang-12-nam-2026']);
});
