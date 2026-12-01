import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDeck, MINORS, SPREADS, drawSpread, encodeSpread, decodeSpread } from '../src/lib/tarot.js';

const deck = buildDeck();
const minors = deck.filter((c) => c.arcana === 'minor');
const card = (id) => deck.find((c) => c.id === id);

test('Bộ bài 78 lá, 56 lá Ẩn Phụ mỗi lá có nghĩa riêng (Waite, Pictorial Key Part III §2), không còn câu ghép theo mẫu', () => {
  assert.equal(deck.length, 78);
  assert.equal(new Set(deck.map((c) => c.id)).size, 78);
  assert.equal(minors.length, 56);
  for (const s of Object.keys(MINORS)) assert.equal(Object.keys(MINORS[s]).length, 14, s);
  for (const k of ['vi', 'en']) {
    assert.equal(new Set(minors.map((c) => c.upright[k])).size, 56, `upright ${k}`);
    assert.equal(new Set(minors.map((c) => c.reversed[k])).size, 56, `reversed ${k}`);
  }
  for (const c of minors) {
    for (const t of [c.upright.vi, c.reversed.vi, c.upright.en, c.reversed.en]) {
      assert.ok(typeof t === 'string' && t.trim().length > 3, c.id);
      assert.ok(!/trong lĩnh vực| in (career, passion|love, relationships|thoughts, communication|money, work)/.test(t), c.id);
    }
  }
});

test('Nghĩa đúng theo Waite ở các lá dễ bị đọc sai', () => {
  assert.match(card('swords-3').upright.vi, /đau lòng/);
  assert.match(card('swords-3').upright.en, /heartbreak/);
  assert.match(card('swords-9').upright.vi, /tuyệt vọng/);
  assert.match(card('swords-9').reversed.en, /suspicion, doubt/);
  assert.match(card('swords-8').upright.vi, /trói buộc/);
  assert.match(card('swords-10').upright.vi, /đau đớn/);
  assert.match(card('cups-4').upright.vi, /Chán chường/);
  assert.match(card('cups-7').upright.vi, /mộng tưởng/);
  // Hai Cốc: §2 không có nghĩa ngược, §4 ghi "Reversed: Passion".
  assert.equal(card('cups-2').reversed.en, 'Passion.');
});

test('Link chia sẻ dựng lại đúng trải bài (kiểu trải, lá, chiều xuôi/ngược)', () => {
  for (const s of Object.keys(SPREADS)) {
    const draw = drawSpread(s);
    const enc = encodeSpread(s, draw);
    assert.equal(enc.s, s);
    const back = decodeSpread(enc.s, enc.c);
    assert.ok(back);
    assert.deepEqual(back.map((d) => [d.card.id, d.reversed]), draw.map((d) => [d.card.id, d.reversed]));
    assert.deepEqual(back.map((d) => d.position.vi), SPREADS[s].vi);
  }
  const x = decodeSpread('three', 'swords-3r,cups-1,major-16');
  assert.deepEqual(x.map((d) => [d.card.id, d.reversed]), [['swords-3', true], ['cups-1', false], ['major-16', false]]);
});

test('Link chia sẻ hỏng thì trả về null (để form trống)', () => {
  assert.equal(decodeSpread('three', 'swords-3,cups-1'), null, 'thiếu lá');
  assert.equal(decodeSpread('one', 'swords-3,cups-1'), null, 'thừa lá');
  assert.equal(decodeSpread('nope', 'swords-3'), null, 'kiểu trải lạ');
  assert.equal(decodeSpread('__proto__', 'swords-3'), null);
  assert.equal(decodeSpread('three', 'swords-15,cups-1,major-16'), null, 'mã lá lạ');
  assert.equal(decodeSpread('three', 'major-22,cups-1,major-16'), null);
  assert.equal(decodeSpread('three', 'cups-1,cups-1r,major-16'), null, 'lá trùng');
  assert.equal(decodeSpread('three', '<b>,cups-1,major-16'), null);
  assert.equal(decodeSpread('three', ''), null);
  assert.equal(decodeSpread(null, null), null);
});
