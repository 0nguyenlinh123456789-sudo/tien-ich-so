// Xuất Word (studio-10): bản .doc không được chứa thứ mà Word không dựng nổi (flex, grid, SVG).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { cvWordBody, toWordFriendlyHtml, wordDocument, setPngDpi, pngDataUrlWithDpi } from '../src/lib/word-export.js';
import { getTemplates } from '../src/lib/doc-templates.js';

// PNG xám 8 bit dựng tay (IHDR, IDAT, IEND) và hàm đọc các khối của nó.
function tinyPng(w, h) {
  const chunk = (type, data) => {
    const td = Buffer.concat([Buffer.from(type), data]);
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8;
  return new Uint8Array(Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.alloc((w + 1) * h))), chunk('IEND', Buffer.alloc(0))]));
}
function pngChunks(bytes) {
  const b = Buffer.from(bytes), out = [];
  for (let at = 8; at < b.length;) {
    const len = b.readUInt32BE(at), type = b.toString('latin1', at + 4, at + 8);
    out.push({ type, data: b.subarray(at + 8, at + 8 + len), crcOk: b.readUInt32BE(at + 8 + len) === (zlib.crc32(b.subarray(at + 4, at + 8 + len)) >>> 0) });
    at += 12 + len;
  }
  return out;
}

const defaults = (tp) => Object.fromEntries(tp.fields.map((f) => [f.name, f.default ?? '']));
const UNSUPPORTED = /display:\s*(?:inline-)?(?:flex|grid)|<svg\b|grid-template|justify-content|align-items|position:\s*(?:absolute|fixed)/i;

test('cvWordBody builds a one-column text CV from the form values: headings, paragraphs, lists and tables only', () => {
  for (const lang of ['vi', 'en']) {
    const cv = getTemplates(lang).find((t) => t.group === 'cv');
    const v = defaults(cv);
    const html = cvWordBody(v, lang);
    assert.ok(!UNSUPPORTED.test(html), `${lang}: flex/grid/svg left in the Word CV`);
    assert.ok(!/<img\b/i.test(html), `${lang}: the text version carries no photo`);
    assert.ok(html.startsWith('<h1'), lang);
    assert.ok(html.includes(v.fullName) && html.includes(v.email) && html.includes(v.phone), `${lang}: name and contacts`);
    assert.equal((html.match(/<table\b/g) || []).length, 2, `${lang}: experience and education tables`);
    assert.equal((html.match(/<tr>/g) || []).length, v.experience.split('\n').length + v.education.split('\n').length, lang);
    assert.ok(html.includes(lang === 'vi' ? 'Kinh nghiệm làm việc' : 'Experience'));
    // Kỹ năng "Excel:4" in ra tên, không in mức.
    assert.ok(html.includes('Facebook Ads, Google Ads') && !/Facebook Ads:5/.test(html), lang);
    // Mỗi tag mở đều thuộc nhóm Word dựng được.
    const tags = new Set([...html.matchAll(/<([a-z0-9]+)\b/gi)].map((m) => m[1].toLowerCase()));
    for (const t of tags) assert.ok(['h1', 'h2', 'p', 'ul', 'li', 'table', 'tr', 'td', 'b'].includes(t), `${lang}: unexpected <${t}>`);
  }
});

test('cvWordBody escapes user text, ignores a bad colour and leaves out empty sections', () => {
  const html = cvWordBody({ fullName: '<script>alert(1)</script>', title: 'A & B', email: '"x"@y.z', color: 'red;background:url(x)', experience: '2020 | <b>Co</b> | Dev | a; b', summary: '   ' }, 'vi');
  assert.ok(!html.includes('<script>') && html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('A &amp; B') && html.includes('&quot;x&quot;@y.z') && html.includes('&lt;b&gt;Co&lt;/b&gt;'));
  assert.ok(!html.includes('red;background') && html.includes('#111827'));
  assert.ok(!html.includes('Giới thiệu') && !html.includes('Học vấn') && !html.includes('Kỹ năng'));
  assert.ok(html.includes('<li>a</li><li>b</li>'));
  assert.equal(cvWordBody({}, 'vi'), '<h1 style="font-size:22pt;margin:0 0 2pt;color:#111827"></h1>');
  assert.ok(cvWordBody({ fullName: 'A', color: '#0d9488' }, 'en').includes('color:#0d9488'));
});

test('toWordFriendlyHtml: every contract and quote loses flex/SVG but keeps its text, tables and bank details', () => {
  for (const lang of ['vi', 'en']) {
    for (const tp of getTemplates(lang).filter((t) => t.group !== 'cv')) {
      const v = defaults(tp);
      const withPay = 'payBank' in v;
      if (withPay) Object.assign(v, { payBank: 'Vietcombank', payAccount: '0123456789', payName: 'NGUYEN VAN A' });
      const src = tp.render(v);
      const out = toWordFriendlyHtml(src);
      const tag = `${lang}/${tp.id}`;
      assert.ok(!UNSUPPORTED.test(out), `${tag}: flex/grid/svg left`);
      assert.equal((out.match(/<table\b/g) || []).length, (src.match(/<table\b/g) || []).length, `${tag}: tables kept`);
      if (withPay) {
        assert.ok(/<svg\b/.test(src), `${tag}: the preview has a QR`);
        assert.ok(out.includes('0123456789') && out.includes('NGUYEN VAN A') && out.includes('THÔNG TIN CHUYỂN KHOẢN'), `${tag}: bank details stay as text`);
        assert.ok(!out.includes('QUÉT MÃ VIETQR'), `${tag}: no "scan the QR" caption when the QR is gone`);
        assert.ok(!/<div[^>]*>\s*<\/div>/.test(out), `${tag}: no empty QR frame left`);
      }
      // Chữ nhìn thấy không đổi (trừ chú thích quét mã).
      const text = (h) => h.replace(/<svg\b[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s*\(QUÉT MÃ VIETQR\)/g, '').replace(/\s+/g, ' ').trim();
      assert.equal(text(out), text(src), `${tag}: visible text changed`);
    }
  }
});

test('toWordFriendlyHtml keeps a QR that was already turned into an <img>, with its caption', () => {
  const html = '<div style="display:flex;gap:14px;border:1px solid #000"><p style="margin:0 0 6pt"><img src="data:image/png;base64,AAAA" width="100" height="100" alt="QR"></p><div style="font-size:13px"><b>THÔNG TIN CHUYỂN KHOẢN (QUÉT MÃ VIETQR)</b></div></div>';
  const out = toWordFriendlyHtml(html);
  assert.ok(out.includes('<img src="data:image/png;base64,AAAA" width="100" height="100" alt="QR">'));
  assert.ok(out.includes('(QUÉT MÃ VIETQR)'));
  assert.ok(out.startsWith('<div style="border:1px solid #000">'));
});

test('toWordFriendlyHtml strips editor attributes, scripts and layout-only declarations', () => {
  const out = toWordFriendlyHtml('<p contenteditable="true" data-cv-sel="1" style="color:red;position:absolute;top:4px;box-shadow:0 0 2px #000;transform:rotate(3deg)">x</p><script>alert(1)</script><span style="display:inline-flex;gap:4px">y</span><i style="display:block">z</i>');
  assert.equal(out, '<p style="color:red">x</p><span>y</span><i style="display:block">z</i>');
  assert.equal(toWordFriendlyHtml(null), '');
});

test('setPngDpi writes a pHYs chunk right after IHDR (384 dpi = 15118 px/m) with a valid CRC, so Word sizes the QR at a quarter of its pixels', () => {
  const src = tinyPng(400, 400);
  const out = setPngDpi(src, 384);
  const chunks = pngChunks(out);
  assert.deepEqual(chunks.map((c) => c.type), ['IHDR', 'pHYs', 'IDAT', 'IEND']);
  assert.ok(chunks.every((c) => c.crcOk), 'every chunk CRC is valid');
  const phys = chunks[1].data;
  assert.deepEqual([phys.readUInt32BE(0), phys.readUInt32BE(4), phys[8]], [15118, 15118, 1]);
  assert.equal(out.length, src.length + 21);
  // 400 px ở 384 dpi = 75 pt = 100 px CSS.
  assert.equal(Math.round((400 / (phys.readUInt32BE(0) * 0.0254)) * 72), 75);
  // Ghi lại lần nữa thì thay khối cũ, không nhân đôi.
  const again = pngChunks(setPngDpi(out, 96));
  assert.deepEqual(again.map((c) => c.type), ['IHDR', 'pHYs', 'IDAT', 'IEND']);
  assert.equal(again[1].data.readUInt32BE(0), 3780);
  assert.deepEqual([...pngChunks(src)[1].data], [...chunks[2].data], 'image data untouched');
  const jpeg = new Uint8Array(40).fill(1);
  assert.equal(setPngDpi(jpeg, 384), jpeg);
});

test('pngDataUrlWithDpi round-trips a base64 PNG data URL and leaves other strings alone', () => {
  const url = 'data:image/png;base64,' + Buffer.from(tinyPng(8, 8)).toString('base64');
  const out = pngDataUrlWithDpi(url, 384);
  assert.ok(out.startsWith('data:image/png;base64,') && out !== url);
  const chunks = pngChunks(Buffer.from(out.split(',')[1], 'base64'));
  assert.deepEqual(chunks.map((c) => c.type), ['IHDR', 'pHYs', 'IDAT', 'IEND']);
  assert.ok(chunks.every((c) => c.crcOk));
  for (const other of ['data:image/jpeg;base64,AAAA', '', 'https://example.com/a.png']) assert.equal(pngDataUrlWithDpi(other, 384), other);
});

test('wordDocument wraps the body in an A4 Word shell that opens in Print Layout, with an escaped title', () => {
  const doc = wordDocument('<p>Nội dung</p>', { title: 'Hợp đồng <A> & "B"' });
  assert.ok(doc.startsWith('<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"'));
  assert.ok(doc.includes('<meta charset="utf-8">'));
  assert.ok(doc.includes('<title>Hợp đồng &lt;A&gt; &amp; &quot;B&quot;</title>'));
  assert.ok(doc.includes('<w:View>Print</w:View>'));
  assert.ok(/@page WordSection1 \{ size: 595\.3pt 841\.9pt; margin: 2cm/.test(doc), 'A4 = 595.3 × 841.9 pt');
  assert.ok(doc.includes('<div class="WordSection1"><p>Nội dung</p></div>'));
  assert.ok(wordDocument('', { font: 'Arial', fontSize: '11pt' }).includes('font-family: Arial; font-size: 11pt'));
});
