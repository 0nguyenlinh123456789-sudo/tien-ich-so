// Tờ in ảnh thẻ (studio-7): bố cục 300 dpi, đường cắt, ghi dpi vào JPEG.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SHEET_DPI, SHEET_PAPERS, SHEET_PHOTOS, mmToPx, layoutPhotoSheet, sheetPhotoForPreset, assignPhotosToCells,
  coverCrop, setJpegDpi, readJpegDpi
} from '../src/lib/photo-sheet.js';
import { ID_PHOTO_PRESETS } from '../src/lib/image-editor.js';

const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('mmToPx at 300 dpi matches the pixel sizes of the ID photo presets', () => {
  assert.equal(SHEET_DPI, 300);
  assert.deepEqual([20, 30, 35, 40, 45, 60].map((mm) => mmToPx(mm)), [236, 354, 413, 472, 531, 709]);
  for (const ph of SHEET_PHOTOS) {
    for (const id of ph.presets) {
      const preset = ID_PHOTO_PRESETS.find((p) => p.id === id);
      assert.ok(preset, `preset ${id} exists`);
      assert.deepEqual([mmToPx(ph.wMm), mmToPx(ph.hMm)], [preset.w, preset.h], `${ph.id} = ${id}`);
      assert.equal(sheetPhotoForPreset(id), ph.id);
    }
  }
  assert.equal(sheetPhotoForPreset('orig'), '');
});

test('paper sizes in pixels: 4R 1200×1800, 5R 1500×2100, A4 2480×3508', () => {
  const px = Object.fromEntries(SHEET_PAPERS.map((p) => [p.id, [mmToPx(p.wMm), mmToPx(p.hMm)]]));
  assert.deepEqual(px, { '4r': [1200, 1800], '5r': [1500, 2100], a4: [2480, 3508] });
});

test('how many photos fit: 8 × 3×4 on 10×15 (landscape), 4 × 4×6 on 10×15 (portrait)', () => {
  const a = layoutPhotoSheet({ paper: '4r', photo: '3x4' });
  assert.deepEqual([a.sheetW, a.sheetH, a.landscape, a.cols, a.rows, a.capacity, a.count], [1800, 1200, true, 4, 2, 8, 8]);
  assert.deepEqual([a.photoW, a.photoH], [354, 472]);
  const b = layoutPhotoSheet({ paper: '4r', photo: '4x6' });
  assert.deepEqual([b.sheetW, b.sheetH, b.landscape, b.cols, b.rows, b.count], [1200, 1800, false, 2, 2, 4]);
  assert.equal(layoutPhotoSheet({ paper: '4r', photo: '2x3' }).count, 16);
});

test('A4: 36 × 3×4 (portrait kept on a tie), 18 × 4×6 (landscape)', () => {
  const a = layoutPhotoSheet({ paper: 'a4', photo: '3x4' });
  assert.deepEqual([a.sheetW, a.sheetH, a.landscape, a.cols, a.rows, a.count], [2480, 3508, false, 6, 6, 36]);
  const b = layoutPhotoSheet({ paper: 'a4', photo: '4x6' });
  assert.deepEqual([b.sheetW, b.sheetH, b.landscape, b.cols, b.rows, b.count], [3508, 2480, true, 6, 3, 18]);
});

test('every paper × photo combination: cells inside the margins, same size, no overlap, grid centred', () => {
  for (const paper of SHEET_PAPERS) for (const photo of SHEET_PHOTOS) {
    const L = layoutPhotoSheet({ paper: paper.id, photo: photo.id });
    const tag = `${paper.id}/${photo.id}`;
    assert.ok(L.capacity >= 1, `${tag} fits at least one`);
    assert.equal(L.cells.length, L.count);
    assert.equal(L.count, L.capacity);
    for (const c of L.cells) {
      assert.deepEqual([c.w, c.h], [L.photoW, L.photoH], tag);
      assert.ok(c.x >= L.marginPx && c.y >= L.marginPx, `${tag} left/top margin`);
      assert.ok(c.x + c.w <= L.sheetW - L.marginPx && c.y + c.h <= L.sheetH - L.marginPx, `${tag} right/bottom margin`);
    }
    for (let i = 0; i < L.cells.length; i++) for (let j = i + 1; j < L.cells.length; j++) {
      assert.ok(!overlap(L.cells[i], L.cells[j]), `${tag} cells ${i}/${j} overlap`);
    }
    const first = L.cells[0], last = L.cells[L.cells.length - 1];
    assert.ok(Math.abs(first.x - (L.sheetW - (last.x + last.w))) <= 1, `${tag} centred horizontally`);
    assert.ok(Math.abs(first.y - (L.sheetH - (last.y + last.h))) <= 1, `${tag} centred vertically`);
    // In ra đúng cỡ: sai số làm tròn điểm ảnh dưới 0,05 mm.
    assert.ok(Math.abs((L.photoW / L.dpi) * 25.4 - photo.wMm) < 0.05 && Math.abs((L.photoH / L.dpi) * 25.4 - photo.hMm) < 0.05, tag);
  }
});

test('cut lines are thin, stay on the sheet and never cover a photo', () => {
  for (const paper of SHEET_PAPERS) for (const photo of SHEET_PHOTOS) for (const count of [0, 1, 3]) {
    const L = layoutPhotoSheet({ paper: paper.id, photo: photo.id, count });
    const tag = `${paper.id}/${photo.id}/${count}`;
    assert.ok(L.lines.length >= 4, tag);
    for (const ln of L.lines) {
      assert.ok(Math.min(ln.w, ln.h) === 2, `${tag} line is 2 px thick`);
      assert.ok(ln.x >= 0 && ln.y >= 0 && ln.x + ln.w <= L.sheetW && ln.y + ln.h <= L.sheetH, `${tag} line on sheet`);
      for (const c of L.cells) assert.ok(!overlap(ln, c), `${tag} line covers a photo`);
    }
    // Mỗi ảnh có đủ 4 đường sát mép.
    for (const c of L.cells) {
      assert.ok(L.lines.some((l) => l.w === 2 && l.x + l.w === c.x && l.y <= c.y && l.y + l.h >= c.y + c.h), `${tag} left`);
      assert.ok(L.lines.some((l) => l.w === 2 && l.x === c.x + c.w && l.y <= c.y && l.y + l.h >= c.y + c.h), `${tag} right`);
      assert.ok(L.lines.some((l) => l.h === 2 && l.y + l.h === c.y && l.x <= c.x && l.x + l.w >= c.x + c.w), `${tag} top`);
      assert.ok(L.lines.some((l) => l.h === 2 && l.y === c.y + c.h && l.x <= c.x && l.x + l.w >= c.x + c.w), `${tag} bottom`);
    }
  }
});

test('count: fewer than capacity keeps that many and stays centred; too many is capped; junk fills the sheet', () => {
  const three = layoutPhotoSheet({ paper: '4r', photo: '3x4', count: 3 });
  assert.equal(three.count, 3);
  assert.equal(three.capacity, 8);
  assert.equal(new Set(three.cells.map((c) => c.y)).size, 1);
  assert.ok(Math.abs(three.cells[0].x - (three.sheetW - (three.cells[2].x + 354))) <= 1);
  const six = layoutPhotoSheet({ paper: '4r', photo: '3x4', count: 6 });
  assert.deepEqual(six.cells.map((c) => c.y).filter((y, i, a) => a.indexOf(y) === i).length, 2);
  assert.equal(layoutPhotoSheet({ paper: '4r', photo: '3x4', count: 99 }).count, 8);
  for (const junk of [undefined, null, '', 'abc', -4, 0, NaN]) assert.equal(layoutPhotoSheet({ paper: '4r', photo: '3x4', count: junk }).count, 8);
  assert.equal(layoutPhotoSheet({ paper: 'nope', photo: 'nope' }).capacity, 8); // id lạ → 4R, 3×4
});

test('a photo larger than the paper gives an empty layout instead of throwing', () => {
  const L = layoutPhotoSheet({ paper: { wMm: 30, hMm: 40 }, photo: '4x6' });
  assert.deepEqual([L.capacity, L.count, L.cells.length, L.lines.length], [0, 0, 0, 0]);
});

test('assignPhotosToCells shares the cells evenly in order', () => {
  assert.deepEqual(assignPhotosToCells(8, 1), [0, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(assignPhotosToCells(8, 2), [0, 0, 0, 0, 1, 1, 1, 1]);
  assert.deepEqual(assignPhotosToCells(8, 3), [0, 0, 0, 1, 1, 1, 2, 2]);
  assert.deepEqual(assignPhotosToCells(4, 9), [0, 1, 2, 3]);
  assert.deepEqual(assignPhotosToCells(0, 3), []);
});

test('coverCrop: same ratio is untouched; wider sources lose the sides; taller sources keep the head', () => {
  assert.deepEqual(coverCrop(354, 472, 354, 472), { sx: 0, sy: 0, sw: 354, sh: 472, cropped: false });
  assert.deepEqual(coverCrop(708, 944, 354, 472), { sx: 0, sy: 0, sw: 708, sh: 944, cropped: false });
  const wide = coverCrop(1000, 800, 300, 400);
  assert.deepEqual(wide, { sx: 200, sy: 0, sw: 600, sh: 800, cropped: true });
  const tall = coverCrop(600, 1200, 300, 400, 0.25);
  assert.deepEqual(tall, { sx: 0, sy: 100, sw: 600, sh: 800, cropped: true });
  assert.equal(coverCrop(0, 0, 300, 400).cropped, false);
});

// Đầu file JPEG mà canvas Chrome xuất ra (audit studio-7): JFIF 1.01, units = 0, mật độ 1:1.
const CANVAS_JPEG_HEAD = [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00];

test('setJpegDpi patches the JFIF density in place (300 dpi, same length, input untouched)', () => {
  const src = new Uint8Array([...CANVAS_JPEG_HEAD, 0xff, 0xdb, 0x01, 0x02, 0xff, 0xd9]);
  assert.deepEqual(readJpegDpi(src), { units: 0, x: 1, y: 1 });
  const out = setJpegDpi(src, 300);
  assert.equal(out.length, src.length);
  assert.deepEqual(readJpegDpi(out), { units: 1, x: 300, y: 300 });
  assert.deepEqual([...out.slice(13, 18)], [0x01, 0x01, 0x2c, 0x01, 0x2c]);
  assert.deepEqual([...out.slice(18)], [...src.slice(18)]);
  assert.deepEqual(readJpegDpi(src), { units: 0, x: 1, y: 1 });
  assert.deepEqual(readJpegDpi(setJpegDpi(src, 600)), { units: 1, x: 600, y: 600 });
});

test('setJpegDpi inserts a JFIF segment when the JPEG has none, and leaves non-JPEG data alone', () => {
  const noJfif = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 0x00, 0x04, 0x01, 0x02, 0xff, 0xd9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(readJpegDpi(noJfif), null);
  const out = setJpegDpi(noJfif);
  assert.equal(out.length, noJfif.length + 18);
  assert.deepEqual(readJpegDpi(out), { units: 1, x: 300, y: 300 });
  assert.deepEqual([...out.slice(0, 2)], [0xff, 0xd8]);
  assert.deepEqual([...out.slice(20)], [...noJfif.slice(2)]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
  assert.equal(setJpegDpi(png), png);
  assert.equal(readJpegDpi(png), null);
});
