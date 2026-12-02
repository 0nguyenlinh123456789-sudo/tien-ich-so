// Tờ in ảnh thẻ (studio-7): xếp nhiều ảnh 3×4, 4×6… lên một tờ giấy ảnh 10×15 (4R), 13×18 (5R) hoặc A4 ở 300 dpi,
// có đường cắt mảnh. Chỉ là phép tính bố cục (không đụng DOM) để kiểm thử được; phần vẽ canvas nằm ở CompressTool.
// Kèm hàm ghi mật độ 300 dpi vào đầu file JPEG (JFIF APP0) để phần mềm in và Word hiểu đúng cỡ cm.

export const SHEET_DPI = 300;

/** mm → px ở mật độ dpi (1 inch = 25,4 mm). 30 mm ở 300 dpi = 354 px. */
export const mmToPx = (mm, dpi = SHEET_DPI) => Math.round((Number(mm) / 25.4) * dpi);

// Khổ giấy. Giấy ảnh 4R/5R tính theo inch (4×6 in, 5×7 in) nên dùng đúng 101,6×152,4 mm và 127×177,8 mm:
// ở 300 dpi là 1200×1800 px và 1500×2100 px, tiệm in tràn khổ không phải co giãn.
export const SHEET_PAPERS = [
  { id: '4r', wMm: 101.6, hMm: 152.4, vi: '10×15 cm (4R)', en: '10×15 cm (4R, 4×6 in)' },
  { id: '5r', wMm: 127, hMm: 177.8, vi: '13×18 cm (5R)', en: '13×18 cm (5R, 5×7 in)' },
  { id: 'a4', wMm: 210, hMm: 297, vi: 'A4 (21×29,7 cm)', en: 'A4 (210×297 mm)' }
];

// Cỡ ảnh trên tờ in. presets = id tương ứng trong ID_PHOTO_PRESETS (image-editor.js) để chọn sẵn cỡ đang cắt.
export const SHEET_PHOTOS = [
  { id: '3x4', wMm: 30, hMm: 40, vi: '3×4 cm', en: '3×4 cm', presets: ['id3x4'] },
  { id: '4x6', wMm: 40, hMm: 60, vi: '4×6 cm', en: '4×6 cm', presets: ['id4x6', 'passport'] },
  { id: '2x3', wMm: 20, hMm: 30, vi: '2×3 cm', en: '2×3 cm', presets: ['id2x3'] },
  { id: '35x45', wMm: 35, hMm: 45, vi: '3,5×4,5 cm', en: '3.5×4.5 cm', presets: ['schengen'] },
  { id: '2in', wMm: 50.8, hMm: 50.8, vi: '5×5 cm (2×2 inch)', en: '2×2 in (51×51 mm)', presets: ['avatar'] }
];

const byId = (list, id) => list.find((x) => x.id === id);

/** Cỡ ảnh trên tờ in ứng với cỡ đang cắt ở bước 2 ('' nếu không có, vd. "Giữ tỷ lệ gốc"). */
export const sheetPhotoForPreset = (presetId) => (SHEET_PHOTOS.find((p) => p.presets.includes(presetId)) || {}).id || '';

/**
 * Bố cục tờ in.
 * - Thử giấy dọc và giấy ngang, lấy chiều xếp được nhiều ảnh hơn (bằng nhau thì giữ giấy dọc).
 * - Lề giấy marginMm để trừ hao phần tiệm in/máy in cắt mép; khe gapMm giữa các ảnh để có chỗ đặt đường cắt.
 * - count = 0 (hoặc bỏ trống) là xếp kín tờ; lớn hơn sức chứa thì lấy sức chứa.
 * - Cụm ảnh được căn giữa tờ. lines là các hình chữ nhật mảnh nằm NGOÀI ảnh (sát mép ảnh), kéo dài qua cả cụm
 *   và thò ra lề để cắt bằng dao rọc hoặc kéo; không đường nào đè lên ảnh.
 * @returns {{ paper:string, photo:string, dpi:number, landscape:boolean, sheetW:number, sheetH:number, photoW:number,
 *   photoH:number, cols:number, rows:number, capacity:number, count:number, marginPx:number, gapPx:number,
 *   cells:{x:number,y:number,w:number,h:number}[], lines:{x:number,y:number,w:number,h:number}[] }}
 */
export function layoutPhotoSheet({ paper = '4r', photo = '3x4', count = 0, dpi = SHEET_DPI, marginMm = 5, gapMm = 2 } = {}) {
  const P = (typeof paper === 'object' && paper) || byId(SHEET_PAPERS, paper) || SHEET_PAPERS[0];
  const F = (typeof photo === 'object' && photo) || byId(SHEET_PHOTOS, photo) || SHEET_PHOTOS[0];
  const photoW = mmToPx(F.wMm, dpi), photoH = mmToPx(F.hMm, dpi);
  const lineW = Math.max(1, Math.round(dpi / 150)); // 2 px ở 300 dpi ≈ 0,17 mm
  const marginPx = Math.max(lineW, mmToPx(Math.max(0, marginMm), dpi));
  const gapPx = Math.max(2 * lineW, mmToPx(Math.max(0, gapMm), dpi));
  const shortSide = mmToPx(Math.min(P.wMm, P.hMm), dpi), longSide = mmToPx(Math.max(P.wMm, P.hMm), dpi);

  const fit = (W, H) => ({
    W, H,
    cols: Math.max(0, Math.floor((W - 2 * marginPx + gapPx) / (photoW + gapPx))),
    rows: Math.max(0, Math.floor((H - 2 * marginPx + gapPx) / (photoH + gapPx)))
  });
  const upright = fit(shortSide, longSide), sideways = fit(longSide, shortSide);
  const landscape = sideways.cols * sideways.rows > upright.cols * upright.rows;
  const pick = landscape ? sideways : upright;
  const capacity = pick.cols * pick.rows;
  const want = Math.floor(Number(count) || 0);
  const n = capacity ? (want > 0 ? Math.min(want, capacity) : capacity) : 0;

  const usedCols = Math.min(n, pick.cols), usedRows = pick.cols ? Math.ceil(n / pick.cols) : 0;
  const gridW = usedCols * photoW + Math.max(0, usedCols - 1) * gapPx;
  const gridH = usedRows * photoH + Math.max(0, usedRows - 1) * gapPx;
  const x0 = Math.round((pick.W - gridW) / 2), y0 = Math.round((pick.H - gridH) / 2);

  const cells = [];
  for (let i = 0; i < n; i++) {
    const c = i % pick.cols, r = Math.floor(i / pick.cols);
    cells.push({ x: x0 + c * (photoW + gapPx), y: y0 + r * (photoH + gapPx), w: photoW, h: photoH });
  }

  const lines = [];
  if (n) {
    // Đường cắt thò ra ngoài cụm ảnh tối đa 3 mm nhưng không chạm mép giấy.
    const ext = Math.max(0, Math.min(mmToPx(3, dpi), x0 - lineW, y0 - lineW));
    for (let c = 0; c < usedCols; c++) {
      const x = x0 + c * (photoW + gapPx);
      lines.push({ x: x - lineW, y: y0 - ext, w: lineW, h: gridH + 2 * ext }, { x: x + photoW, y: y0 - ext, w: lineW, h: gridH + 2 * ext });
    }
    for (let r = 0; r < usedRows; r++) {
      const y = y0 + r * (photoH + gapPx);
      lines.push({ x: x0 - ext, y: y - lineW, w: gridW + 2 * ext, h: lineW }, { x: x0 - ext, y: y + photoH, w: gridW + 2 * ext, h: lineW });
    }
  }

  return {
    paper: P.id || '', photo: F.id || '', dpi, landscape, sheetW: pick.W, sheetH: pick.H, photoW, photoH,
    cols: pick.cols, rows: pick.rows, capacity, count: n, marginPx, gapPx, cells, lines
  };
}

/**
 * Ảnh nào nằm ở ô thứ i khi xếp `photos` ảnh khác nhau lên `count` ô: chia đều theo thứ tự (AAAABBBB), ảnh đầu
 * nhận phần dư. Trả về chỉ số ảnh cho từng ô.
 */
export function assignPhotosToCells(count, photos) {
  const n = Math.max(0, Math.floor(count)), k = Math.max(1, Math.min(Math.floor(photos) || 1, n || 1));
  return Array.from({ length: n }, (_, i) => Math.floor((i * k) / n));
}

/**
 * Vùng cắt trên ảnh nguồn (sw×sh) để phủ kín ô có tỉ lệ cw:ch mà không méo: giữ giữa theo chiều ngang, theo chiều
 * dọc lệch lên trên (topBias 0 = sát đỉnh, 0,5 = chính giữa) để không cắt mất đầu.
 * @returns {{ sx:number, sy:number, sw:number, sh:number, cropped:boolean }}
 */
export function coverCrop(srcW, srcH, cellW, cellH, topBias = 0.25) {
  const want = cellW / cellH, have = srcW / srcH;
  if (!(srcW > 0 && srcH > 0 && cellW > 0 && cellH > 0)) return { sx: 0, sy: 0, sw: srcW, sh: srcH, cropped: false };
  if (Math.abs(have - want) / want < 0.01) return { sx: 0, sy: 0, sw: srcW, sh: srcH, cropped: false };
  if (have > want) {
    const w = srcH * want;
    return { sx: (srcW - w) / 2, sy: 0, sw: w, sh: srcH, cropped: true };
  }
  const h = srcW / want;
  return { sx: 0, sy: (srcH - h) * Math.min(1, Math.max(0, topBias)), sw: srcW, sh: h, cropped: true };
}

const isJpeg = (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8;
const hasJfif = (b) => b.length >= 20 && b[2] === 0xff && b[3] === 0xe0
  && b[6] === 0x4a && b[7] === 0x46 && b[8] === 0x49 && b[9] === 0x46 && b[10] === 0x00;

/**
 * Ghi mật độ điểm ảnh (dpi) vào đoạn JFIF APP0 của file JPEG. Canvas của trình duyệt xuất JPEG với units = 0
 * (không có dpi) nên phần mềm coi ảnh là 96 dpi và in sai cỡ. Sửa tại chỗ (file không đổi dung lượng); file chưa
 * có đoạn JFIF thì chèn thêm 18 byte ngay sau SOI. Không phải JPEG thì trả nguyên.
 * @param {Uint8Array} bytes
 * @returns {Uint8Array}
 */
export function setJpegDpi(bytes, dpi = SHEET_DPI) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (!isJpeg(b)) return b;
  const d = Math.max(1, Math.min(65535, Math.round(Number(dpi) || SHEET_DPI)));
  if (hasJfif(b)) {
    const out = b.slice();
    out[13] = 1; // units: 1 = điểm ảnh trên inch
    out[14] = d >> 8; out[15] = d & 255;
    out[16] = d >> 8; out[17] = d & 255;
    return out;
  }
  const app0 = [0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, d >> 8, d & 255, d >> 8, d & 255, 0x00, 0x00];
  const out = new Uint8Array(b.length + app0.length);
  out.set(b.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(b.subarray(2), 2 + app0.length);
  return out;
}

/** Mật độ ghi trong JFIF APP0: { units, x, y } (units 1 = dpi), hoặc null nếu file không có. */
export function readJpegDpi(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (!isJpeg(b) || !hasJfif(b)) return null;
  return { units: b[13], x: (b[14] << 8) | b[15], y: (b[16] << 8) | b[17] };
}
