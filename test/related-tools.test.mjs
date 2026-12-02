// Audit home-8, cross-1, trust-1, study-discover, destiny-1, bhxh-12: "Việc thường làm tiếp theo" must be
// about the task just done, not Portfolio / CV / ảnh thẻ on every page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOOLS, getTool, nextStepToolsFor, primaryToolsIn, toolPriority } from '../src/data/tools.js';
import { RELATED_VI, RELATED_EN, RELATED_PAGES, CAREER_TOOLS, relatedIds } from '../src/data/related-tools.js';

const ids = (toolId, lang = 'vi') => nextStepToolsFor(toolId, lang).map((t) => t.id);

test('every tool has an entry; every entry names existing tools or pages and never the tool itself', () => {
  for (const t of TOOLS) assert.ok(RELATED_VI[t.id], `missing RELATED_VI.${t.id}`);
  for (const [map, name] of [[RELATED_VI, 'vi'], [RELATED_EN, 'en']]) {
    for (const [id, list] of Object.entries(map)) {
      assert.ok(getTool(id), `${name}: unknown tool ${id}`);
      assert.ok(list.length >= 3, `${name}.${id} needs at least 3 entries`);
      assert.equal(new Set(list).size, list.length, `${name}.${id} has duplicates`);
      for (const key of list) {
        assert.notEqual(key, id, `${name}.${id} lists itself`);
        if (key.startsWith('page:')) assert.ok(RELATED_PAGES[key.slice(5)], `${name}.${id}: unknown page ${key}`);
        else assert.ok(getTool(key), `${name}.${id}: unknown tool ${key}`);
      }
    }
  }
});

test('three next steps on every tool page, in both languages, none of them the tool itself', () => {
  for (const t of TOOLS) for (const lang of ['vi', 'en']) {
    const out = nextStepToolsFor(t.id, lang);
    assert.equal(out.length, 3, `${t.id}/${lang}`);
    assert.ok(out.every((x) => x.id !== t.id && x.icon && x.title[lang]), `${t.id}/${lang}`);
    assert.equal(new Set(out.map((x) => x.id)).size, 3, `${t.id}/${lang} repeats a step`);
  }
});

test('Portfolio is suggested only after the career tools', () => {
  for (const t of TOOLS) for (const lang of ['vi', 'en']) {
    if (!CAREER_TOOLS.includes(t.id)) assert.ok(!ids(t.id, lang).includes('portfolio'), `${t.id}/${lang} suggests Portfolio`);
  }
});

test('the tasks named in the audit lead to related tools', () => {
  assert.deepEqual(ids('salary'), ['pitannual', 'overtime', 'severance']);
  assert.deepEqual(ids('loan'), ['savings', 'fire', 'truocba']);
  assert.deepEqual(ids('lunar'), ['goodday', 'countdown', 'holidays']);
  assert.deepEqual(ids('diemtb'), ['gpa', 'ielts', 'percent']);
  assert.deepEqual(ids('gpa').slice(0, 2), ['diemtb', 'ielts']);
  assert.deepEqual(ids('ielts').slice(0, 2), ['gpa', 'diemtb']);
  assert.deepEqual(ids('severance'), ['lumpsum', 'page:official-forms', 'forms']);
  assert.deepEqual(ids('pension'), ['retireage', 'lumpsum', 'savings']);
  assert.deepEqual(ids('pregnancy'), ['maternity', 'bmi', 'datediff']);
  assert.deepEqual(ids('bmi'), ['pregnancy', 'age', 'convert']);
  assert.deepEqual(ids('numerology'), ['tarot', 'goodday', 'lunar']);
  assert.deepEqual(ids('tarot'), ['numerology', 'goodday', 'lunar']);
  assert.deepEqual(ids('goodday'), ['lunar', 'holidays', 'numerology']);
  assert.deepEqual(ids('electric').slice(0, 1), ['water']);
  assert.equal(ids('address')[0], 'page:official-forms');
});

test('a page entry resolves to a link (href) and Vietnamese-only pages are skipped in English', () => {
  const step = nextStepToolsFor('address', 'vi')[0];
  assert.equal(step.href, '/bieu-mau-nha-nuoc');
  assert.ok(step.title.vi && step.desc.vi);
  assert.ok(!ids('address', 'en').some((id) => id.startsWith('page:')));
  assert.ok(!ids('severance', 'en').some((id) => id.startsWith('page:')));
});

test('a tool without an entry falls back to the other tools of its own section', () => {
  assert.deepEqual(relatedIds('no-such-tool'), []);
  const saved = RELATED_VI.water;
  delete RELATED_VI.water;
  try {
    const out = nextStepToolsFor('water', 'vi');
    assert.equal(out.length, 3);
    assert.ok(out.every((t) => t.section === 'life' && t.id !== 'water'));
  } finally { RELATED_VI.water = saved; }
});

test('Vietnamese section pages lead with what the section promises (audit home-6); English order is unchanged', () => {
  assert.deepEqual(primaryToolsIn('life', 'vi').slice(0, 4).map((t) => t.id), ['address', 'lunar', 'electric', 'water']);
  assert.deepEqual(primaryToolsIn('finance', 'vi').slice(0, 3).map((t) => t.id), ['salary', 'pitannual', 'overtime']);
  assert.equal(primaryToolsIn('finance', 'en')[0].id, 'fire');
  assert.equal(primaryToolsIn('tools', 'en')[0].id, 'portfolio');
  for (const id of toolPriority('vi')) assert.ok(getTool(id), `unknown tool in Vietnamese priority list: ${id}`);
});
