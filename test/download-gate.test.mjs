// Audit home-3: exports must never wait behind a popup. gate() runs the download/print at once and
// shows the small support note (#dl-gate) at most once per browser session.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gate, claimSupportNote } from '../src/scripts/download-gate.js';

const memoryStore = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};
const blockedStore = () => ({ getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('SecurityError'); } });
const fakeNote = () => {
  const close = { onclick: null };
  return { hidden: true, close, querySelector: (sel) => (sel === '[data-dl-close]' ? close : null) };
};
const fakeDoc = (note) => ({ getElementById: (id) => (id === 'dl-gate' ? note : null) });

test('gate runs the export synchronously, before any note is shown', () => {
  const note = fakeNote();
  const order = [];
  gate(() => order.push(note.hidden ? 'saved-before-note' : 'note-first'), { document: fakeDoc(note), storage: memoryStore() });
  assert.deepEqual(order, ['saved-before-note']);
  assert.equal(note.hidden, false);
});

test('the support note shows once per session, every download still runs', () => {
  const note = fakeNote();
  const env = { document: fakeDoc(note), storage: memoryStore() };
  let saved = 0;
  gate(() => saved++, env);
  assert.equal(note.hidden, false);
  note.close.onclick(); // × closes it
  assert.equal(note.hidden, true);
  gate(() => saved++, env);
  gate(() => saved++, env);
  assert.equal(saved, 3);
  assert.equal(note.hidden, true);
});

test('nested gate (CV .doc, Portfolio HTML wrap downloadBlob in gate) saves on the first click', () => {
  const note = fakeNote();
  const env = { document: fakeDoc(note), storage: memoryStore() };
  let saved = 0;
  gate(() => gate(() => saved++, env), env);
  assert.equal(saved, 1);
  assert.equal(note.hidden, false);
});

test('no #dl-gate on the page, or storage blocked: export runs and nothing nags', () => {
  let saved = 0;
  gate(() => saved++, { document: fakeDoc(null), storage: memoryStore() });
  const note = fakeNote();
  gate(() => saved++, { document: fakeDoc(note), storage: blockedStore() });
  gate(() => saved++, { document: null, storage: null });
  assert.equal(saved, 3);
  assert.equal(note.hidden, true);
  assert.equal(claimSupportNote(null), false);
  assert.equal(claimSupportNote(blockedStore()), false);
});

test('downloadBlob (CSV, PNG, ZIP exports) clicks the download link on the first call', async () => {
  const note = fakeNote();
  const clicks = [];
  const saved = { document: globalThis.document, sessionStorage: globalThis.sessionStorage, create: URL.createObjectURL, revoke: URL.revokeObjectURL };
  globalThis.document = {
    getElementById: (id) => (id === 'dl-gate' ? note : null),
    createElement: () => ({ click() { clicks.push(this.download); }, remove() {} }),
    body: { appendChild() {} }
  };
  globalThis.sessionStorage = memoryStore();
  URL.createObjectURL = () => 'blob:test';
  URL.revokeObjectURL = () => {};
  try {
    const { downloadBlob, downloadText } = await import('../src/lib/format.js');
    downloadText('lich-tra-no.csv', 'a,b');
    downloadBlob('anh.png', new Blob(['x']));
    assert.deepEqual(clicks, ['lich-tra-no.csv', 'anh.png']);
    assert.equal(note.hidden, false); // shown once, after the first file was already saved
  } finally {
    globalThis.document = saved.document;
    globalThis.sessionStorage = saved.sessionStorage;
    URL.createObjectURL = saved.create;
    URL.revokeObjectURL = saved.revoke;
  }
});
