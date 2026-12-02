// Ảnh thẻ: tách nền theo màu (studio-6), cỡ ảnh hộ chiếu (studio-8), ép dung lượng KB (studio-11).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  replaceBackgroundCanvas, replaceBackgroundWithCheck, subjectBleed, BLEED_WARN, ID_PHOTO_PRESETS,
  encodeCanvasToTarget, dataUrlBytes, dataUrlMime, extOfMime, targetBytesOf
} from '../src/lib/image-editor.js';

// ---------- canvas giả cho tách nền: chỉ cần getImageData / putImageData ----------
function pixelCanvas(w, h, paintFn) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, g, b] = paintFn(x, y);
    const i = (y * w + x) * 4;
    data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
  }
  const ctx = { getImageData: () => ({ data }), putImageData: () => {} };
  return { width: w, height: h, data, getContext: () => ctx };
}

// Chân dung 354×472: mặt da ở giữa, áo chạm hai mép dưới (từ 62% chiều cao), tường phía sau.
const portrait = (wall, shirt) => (x, y) => {
  const w = 354, h = 472;
  const face = ((x - w / 2) / 80) ** 2 + ((y - h * 0.36) / 105) ** 2 <= 1;
  if (face) return [236, 194, 164];
  if (y >= h * 0.62) return shirt;
  return wall;
};
const BLUE = '#1d4ed8';
const shirtTurnedBlue = (cv, shirt) => {
  let n = 0, t = 0;
  for (let y = Math.ceil(472 * 0.64); y < 472; y += 2) for (let x = 0; x < 354; x += 2) {
    const i = (y * 354 + x) * 4;
    t++;
    const d = Math.abs(cv.data[i] - shirt[0]) + Math.abs(cv.data[i + 1] - shirt[1]) + Math.abs(cv.data[i + 2] - shirt[2]);
    if (d > 60) n++;
  }
  return n / t;
};

test('colour-based cutout keeps a white shirt on a light-grey wall (no side seeds below 55% height)', () => {
  const shirt = [250, 250, 250];
  const cv = pixelCanvas(354, 472, portrait([235, 235, 235], shirt));
  replaceBackgroundCanvas(cv, BLUE, 38, 2);
  assert.ok(shirtTurnedBlue(cv, shirt) < 0.05, `shirt recoloured ${shirtTurnedBlue(cv, shirt)}`);
  // tường đã đổi sang xanh
  const i = (10 * 354 + 10) * 4;
  assert.ok(cv.data[i + 2] > 180 && cv.data[i] < 80);
});

test('a dark shirt is untouched and raises no warning', () => {
  const shirt = [30, 41, 59];
  const cv = pixelCanvas(354, 472, portrait([235, 235, 235], shirt));
  const bleed = replaceBackgroundWithCheck(cv, BLUE, 38, 2);
  assert.ok(bleed < BLEED_WARN, `bleed ${bleed}`);
  assert.ok(shirtTurnedBlue(cv, shirt) < 0.02);
});

test('a white shirt on a white wall cannot be separated by colour: the check reports it', () => {
  const cv = pixelCanvas(354, 472, portrait([250, 250, 250], [250, 250, 250]));
  const bleed = replaceBackgroundWithCheck(cv, BLUE, 38, 2);
  assert.ok(bleed > BLEED_WARN, `bleed ${bleed}`);
});

test('the "Giữ người" brush restores the clothing', () => {
  const strokes = [];
  for (let y = 0.66; y <= 1; y += 0.04) for (let x = 0; x <= 1; x += 0.04) strokes.push({ x, y, r: 6, mode: 'keep' });
  const cv = pixelCanvas(354, 472, portrait([250, 250, 250], [250, 250, 250]));
  const bleed = replaceBackgroundWithCheck(cv, BLUE, 38, 2, strokes);
  assert.ok(bleed < BLEED_WARN, `bleed ${bleed}`);
});

test('subjectBleed compares only the lower-centre box', () => {
  const w = 100, h = 100, a = new Uint8ClampedArray(w * h * 4), b = new Uint8ClampedArray(w * h * 4);
  assert.equal(subjectBleed(a, b, w, h), 0);
  for (let i = 0; i < b.length; i += 4) b[i + 2] = 200;
  assert.equal(subjectBleed(a, b, w, h), 1);
});

// ---------- cỡ ảnh ----------
const px300 = (cm) => Math.round((cm / 2.54) * 300);

test('Hộ chiếu VN = 4×6 cm nền trắng (TT 31/2023/TT-BCA mẫu TK01 chú thích 1, hiệu lực 15/8/2023; mẫu thay bởi TT 69/2026/TT-BCA từ 01/7/2026; QĐ 4245/QĐ-BCA-QLXNC TTHC 1.001471)', () => {
  const p = ID_PHOTO_PRESETS.find((x) => x.id === 'passport');
  assert.equal(p.w, px300(4));
  assert.equal(p.h, px300(6));
  assert.equal(p.bg, '#ffffff');
  assert.equal(p.ratio, '2/3');
  assert.match(p.vi, /4×6/);
  // Không còn nút "Hộ chiếu" nào cho cỡ 3.5×4.5
  for (const x of ID_PHOTO_PRESETS) if (x.w === px300(3.5)) assert.doesNotMatch(x.vi, /hộ chiếu/i);
});

test('Visa Schengen 35×45 mm (Bộ Ngoại giao Séc) and ID sizes at 300 dpi', () => {
  const s = ID_PHOTO_PRESETS.find((x) => x.id === 'schengen');
  assert.equal(s.w, px300(3.5));
  assert.equal(s.h, px300(4.5));
  assert.equal(s.ratio, '7/9');
  const id = Object.fromEntries(ID_PHOTO_PRESETS.map((x) => [x.id, x]));
  assert.deepEqual([id.id3x4.w, id.id3x4.h], [px300(3), px300(4)]);
  assert.deepEqual([id.id4x6.w, id.id4x6.h], [px300(4), px300(6)]);
  assert.deepEqual([id.id2x3.w, id.id2x3.h], [px300(2), px300(3)]);
  // Ảnh số visa Mỹ: vuông, tối thiểu 600×600 px (travel.state.gov)
  assert.deepEqual([id.avatar.w, id.avatar.h], [600, 600]);
});

// ---------- ép dung lượng: canvas giả có toDataURL theo mô hình kích thước ----------
const b64 = (n) => 'A'.repeat(Math.ceil((n * 4) / 3 / 4) * 4);
function encCanvas(w, h, { complexity = 1, webp = true } = {}) {
  return {
    width: w,
    height: h,
    toDataURL(fmt = 'image/png', q = 0.92) {
      let mime = fmt === 'image/webp' && !webp ? 'image/png' : fmt;
      if (mime !== 'image/jpeg' && mime !== 'image/webp') mime = 'image/png';
      const px = this.width * this.height;
      const bytes = mime === 'image/png' ? px * 3 * complexity : px * (0.02 + 1.1 * q * q) * complexity;
      return `data:${mime};base64,${b64(Math.round(bytes))}`;
    },
    getContext() { return { fillRect() {}, drawImage() {}, set fillStyle(_) {} }; }
  };
}
const mk = (w, h) => encCanvas(w, h);

test('dataUrlBytes is exact and mime/extension come from the data URL', () => {
  assert.equal(dataUrlBytes('data:image/jpeg;base64,QUJD'), 3);
  assert.equal(dataUrlBytes('data:image/jpeg;base64,QUI='), 2);
  assert.equal(dataUrlBytes('data:image/jpeg;base64,QQ=='), 1);
  assert.equal(dataUrlMime('data:image/webp;base64,AAAA'), 'image/webp');
  assert.equal(extOfMime('image/png'), 'png');
  assert.equal(extOfMime('image/jpeg'), 'jpg');
  assert.equal(targetBytesOf(100), 100000);
});

test('PNG with a KB target switches to JPEG and meets the target', () => {
  const r = encodeCanvasToTarget(encCanvas(1920, 2560), { format: 'image/png', targetKb: 100, quality: 85 }, { createCanvas: mk });
  assert.equal(r.format, 'image/jpeg');
  assert.equal(r.formatChanged, true);
  assert.ok(r.bytes <= 100000, `${r.bytes}`);
  assert.equal(r.overTarget, false);
});

test('ID size (keepSize) never changes pixel dimensions; a miss is reported, not hidden', () => {
  const cv = encCanvas(472, 709, { complexity: 8 });
  const r = encodeCanvasToTarget(cv, { format: 'image/jpeg', targetKb: 20, quality: 88, keepSize: true }, { createCanvas: mk });
  assert.deepEqual([r.width, r.height], [472, 709]);
  assert.equal(r.resized, false);
  assert.equal(r.overTarget, r.bytes > 20000);
  const ok = encodeCanvasToTarget(encCanvas(354, 472), { format: 'image/jpeg', targetKb: 50, quality: 90, keepSize: true }, { createCanvas: mk });
  assert.deepEqual([ok.width, ok.height], [354, 472]);
  assert.ok(ok.bytes <= 50000 && !ok.overTarget);
});

test('free-size photo is scaled down step by step until it fits', () => {
  const r = encodeCanvasToTarget(encCanvas(1920, 2560, { complexity: 3 }), { format: 'image/jpeg', targetKb: 50, quality: 85, keepSize: false }, { createCanvas: mk });
  assert.ok(r.bytes <= 50000, `${r.bytes}`);
  assert.equal(r.overTarget, false);
  assert.equal(r.resized, true);
  assert.ok(r.width < 1920 && Math.abs(r.width / r.height - 1920 / 2560) < 0.01);
});

test('low chosen quality (30%) is never raised to 0.4 while shrinking a free-size photo', () => {
  const r = encodeCanvasToTarget(encCanvas(1920, 2560), { format: 'image/jpeg', targetKb: 100, quality: 30, keepSize: false }, { createCanvas: mk });
  assert.ok(r.quality <= 0.3 + 1e-9, `quality ${r.quality} above the user's 0.3`);
  assert.ok(r.bytes <= 100000 && !r.overTarget, `${r.bytes}`);
  // Mô hình canvas giả: ở q=0,3 mỗi điểm ảnh ≈ 0,119 byte → cỡ lớn nhất vừa 100 KB rộng ≈ 794 px.
  // Trước đây ép ở q=0,4 nên chỉ còn ≈ 618 px; giờ phải giữ gần cỡ lớn nhất có thể.
  const idealW = Math.sqrt((100000 / (0.02 + 1.1 * 0.09)) * (1920 / 2560));
  assert.ok(r.width >= idealW * 0.85 && r.width <= idealW, `width ${r.width} vs ideal ${idealW.toFixed(0)}`);
  assert.equal(r.resized, true);
});

test('transparent output stays PNG; with a fixed size a miss is flagged', () => {
  const r = encodeCanvasToTarget(encCanvas(600, 600), { format: 'image/png', bgMode: 'transparent', targetKb: 50, keepSize: true }, { createCanvas: mk });
  assert.equal(r.format, 'image/png');
  assert.equal(r.overTarget, true);
});

test('Safari-style WebP fallback (returns PNG) is detected and still meets the target', () => {
  const cv = encCanvas(1200, 1600, { webp: false });
  const r = encodeCanvasToTarget(cv, { format: 'image/webp', targetKb: 200, quality: 85 }, { createCanvas: (w, h) => encCanvas(w, h, { webp: false }) });
  assert.equal(r.format, 'image/jpeg');
  assert.ok(r.bytes <= 200000);
});

test('no target: plain encode at the chosen quality', () => {
  const r = encodeCanvasToTarget(encCanvas(800, 600), { format: 'image/jpeg', quality: 80 }, { createCanvas: mk });
  assert.equal(r.targetBytes, 0);
  assert.equal(r.overTarget, false);
  assert.deepEqual([r.width, r.height], [800, 600]);
});
