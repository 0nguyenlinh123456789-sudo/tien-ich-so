// studio-4: hoàn tác chỉnh tay trên bản xem trước CV không được tự coi là "hết chỉnh tay" khi lịch sử bị cắt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEditHistory, cleanEditorHtml } from '../src/lib/doc-templates.js';

const RENDER = '<div class="cv"><h1>Nguyen Van A</h1><p>Ke toan</p></div>';
const withBg = (i) => `<div class="cv" style="background-color: rgb(${i}, 0, 0);"><h1>Nguyen Van A</h1><p>Ke toan</p></div>`;

test('history capped at 25: undoing 25 steps after 40 edits is NOT back to the render', () => {
  const h = createEditHistory(25);
  h.setRendered(RENDER);
  let cur = RENDER;
  for (let i = 1; i <= 40; i++) { h.push(cur); cur = withBg(i); }
  for (let i = 0; i < 25; i++) cur = h.undo();
  assert.equal(h.undo(), null, 'history exhausted');
  assert.equal(h.isRendered(cur), false, 'oldest kept step still has a hand edit');
});

test('undoing back to the exact render is recognised, ignoring selection/hover/contenteditable marks', () => {
  const h = createEditHistory(25);
  h.setRendered(RENDER);
  // Bấm chọn chữ: ảnh chụp còn contenteditable của phần tử chọn trước, không phải chỉnh sửa.
  h.push('<div class="cv"><h1 contenteditable="true">Nguyen Van A</h1><p>Ke toan</p></div>');
  h.push(RENDER.replace('<p>', '<p data-cv-hover="1">'));
  assert.equal(h.isRendered(h.undo()), true);
  assert.equal(h.isRendered(h.undo()), true);
  assert.equal(cleanEditorHtml('<b data-cv-sel="1" contenteditable="true">x</b>'), '<b>x</b>');
});

test('duplicate consecutive snapshots are stored once; setRendered clears history', () => {
  const h = createEditHistory(25);
  h.setRendered(RENDER);
  h.push(RENDER); h.push(RENDER); h.push(withBg(1));
  assert.equal(h.size, 2);
  h.setRendered(withBg(2));
  assert.equal(h.size, 0);
  assert.equal(h.isRendered(withBg(2)), true);
});
