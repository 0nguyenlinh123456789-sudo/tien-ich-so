// Audit mob-6: on phones the export note is put into the page flow under the card that holds the pressed
// button, so it can never cover a result value. Wider screens keep the small corner note.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gate, isPhone, inlineAnchor } from '../src/scripts/download-gate.js';

const memoryStore = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};
const win = (phone) => ({ matchMedia: (q) => ({ matches: phone && q === '(max-width: 639px)' }) });
const note = () => {
  const cls = new Set();
  return {
    hidden: true,
    placedAfter: null,
    classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) },
    querySelector: () => null
  };
};
// A pressed button inside <main>, whose nearest card is `card`.
const button = (card, inMain = true) => ({ closest: (sel) => (sel === 'main' ? (inMain ? {} : null) : card) });
const card = () => ({ after: null, insertAdjacentElement(pos, el) { this.after = [pos, el]; } });
const doc = (el) => ({ getElementById: (id) => (id === 'dl-gate' ? el : null) });

test('isPhone: phone-width media query only; no matchMedia means not a phone', () => {
  assert.equal(isPhone(win(true)), true);
  assert.equal(isPhone(win(false)), false);
  assert.equal(isPhone(null), false);
  assert.equal(isPhone({}), false);
  assert.equal(isPhone({ matchMedia() { throw new Error('x'); } }), false);
});

test('inlineAnchor: the card holding the pressed element, only inside <main>', () => {
  const c = card();
  assert.equal(inlineAnchor(button(c)), c);
  assert.equal(inlineAnchor(button(c, false)), null);
  assert.equal(inlineAnchor(null), null);
  assert.equal(inlineAnchor({}), null);
});

test('phone: the note moves after the card and becomes an inline block; the export still runs first', () => {
  const el = note();
  const c = card();
  const order = [];
  gate(() => order.push(el.hidden ? 'saved' : 'note-first'), { document: doc(el), storage: memoryStore(), window: win(true), target: button(c) });
  assert.deepEqual(order, ['saved']);
  assert.deepEqual(c.after, ['afterend', el]);
  assert.equal(el.classList.contains('dl-inline'), true);
  assert.equal(el.hidden, false);
});

test('wide screen, or nothing pressed inside <main>: the note stays the corner toast', () => {
  for (const env of [{ window: win(false), target: button(card()) }, { window: win(true), target: null }, { window: win(true), target: button(card(), false) }]) {
    const el = note();
    el.classList.add('dl-inline'); // left over from an earlier phone-width show
    const c = env.target ? env.target.closest('.card') : null;
    gate(() => {}, { document: doc(el), storage: memoryStore(), ...env });
    assert.equal(el.classList.contains('dl-inline'), false);
    assert.equal(el.hidden, false);
    if (c) assert.equal(c.after, null);
  }
});
