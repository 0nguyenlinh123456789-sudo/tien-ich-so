import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textStats, stripVietnamese, TRANSFORMS, topWords, smsInfo, countSentences } from '../src/lib/text-tools.js';

test('counts Vietnamese words and characters', () => {
  const s = 'Xin chào Việt Nam. Hôm nay trời đẹp!\n\nĐoạn hai.';
  const r = textStats(s);
  assert.equal(r.words, 10);
  assert.equal(r.sentences, 3);
  assert.equal(r.paragraphs, 2);
  assert.equal(textStats('').words, 0);
  assert.equal(textStats('  - ; ').words, 0);
  assert.equal(textStats('Việt').chars, 4);
});

test('sentences are not split by thousand separators, TP.HCM, domains or "TP. "', () => {
  assert.equal(textStats('Lương tháng này là 15.000.000 đồng. Tôi sống ở TP.HCM.').sentences, 2);
  assert.equal(countSentences('Văn phòng ở TP. Hồ Chí Minh. Gặp ThS. Lan lúc 9h.'), 2);
  assert.equal(countSentences('Xem tại abc.vn nhé! Giá 3.5 triệu?'), 2);
  assert.equal(countSentences('Anh nói: "Đi thôi." Rồi đi.'), 2);
  assert.equal(countSentences('Táo, cam, v.v. Tôi thích cả hai'), 2);
  assert.equal(countSentences('Tôi sống ở TP.'), 1);
  assert.equal(countSentences(''), 0);
});

test('SMS: accented Vietnamese is Unicode (70/67), plain text GSM (160/153) – 3GPP TS 23.038', () => {
  const vi = 'Chào bạn, đơn hàng của bạn đã được giao thành công. Cảm ơn bạn đã mua sắm tại cửa hàng chúng tôi nhé!';
  const a = smsInfo(vi);
  assert.equal(a.unicode, true);
  assert.equal(a.length, 101);
  assert.equal(a.parts, 2);
  const b = smsInfo(stripVietnamese(vi));
  assert.equal(b.unicode, false);
  assert.equal(b.parts, 1);
  assert.equal(b.left, 160 - 101);
  assert.deepEqual([smsInfo('a'.repeat(160)).parts, smsInfo('a'.repeat(161)).parts, smsInfo('a'.repeat(306)).parts, smsInfo('a'.repeat(307)).parts], [1, 2, 2, 3]);
  assert.deepEqual([smsInfo('ê'.repeat(70)).parts, smsInfo('ê'.repeat(71)).parts, smsInfo('ê'.repeat(134)).parts, smsInfo('ê'.repeat(135)).parts], [1, 2, 2, 3]);
  // à, é are in the GSM set; € costs 2; an emoji is 2 UTF-16 units.
  assert.equal(smsInfo('Café à').unicode, false);
  assert.equal(smsInfo('5€').length, 3);
  assert.equal(smsInfo('ok 👍').length, 5);
  assert.equal(smsInfo('').parts, 0);
});

test('transforms', () => {
  assert.equal(stripVietnamese('Đường phố Hà Nội'), 'Duong pho Ha Noi');
  assert.equal(TRANSFORMS.slug('Tính lương tăng ca 2026!'), 'tinh-luong-tang-ca-2026');
  assert.equal(TRANSFORMS.title('xin chào việt nam'), 'Xin Chào Việt Nam');
  assert.equal(TRANSFORMS.sentence('xin chào. hẹn gặp lại'), 'Xin chào. Hẹn gặp lại');
  assert.equal(TRANSFORMS.upper('đi'), 'ĐI');
  assert.deepEqual(topWords('a bb bb cc', 1), [['bb', 2]]);
});
