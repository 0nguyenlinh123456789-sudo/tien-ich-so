// Đếm từ/ký tự và biến đổi văn bản; chạy hoàn toàn trên trình duyệt.

export function stripVietnamese(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}

// Short abbreviations whose dot is followed by a space but does not end a sentence ("TP. Hồ Chí Minh", "ThS. Lan").
const ABBR = new Set(['tp', 'tx', 'tt', 'q', 'p', 'ths', 'ts', 'pgs', 'gs', 'bs', 'mr', 'mrs', 'ms', 'dr', 'tr', 'vd']);
const HAS_TEXT = /[\p{L}\p{N}]/u;

const NEXT_WORD = /\s+\S/uy;

/**
 * Sentences: a terminator counts only before whitespace or the end, so "15.000.000", "TP.HCM", "abc.vn" stay inside one.
 * One pass, linear in the length: every character is tested once (pasted lists of "P. …, Q. 1, TP. HCM" stay fast).
 */
export function countSentences(s) {
  const t = String(s).normalize('NFC');
  // The lookbehind starts a match only at the first mark of a run, so a long "....." is not re-scanned from each dot.
  const re = /(?<![.!?…])[.!?…]+["'”’»)\]]*(?=\s|$)/gu;
  let n = 0, pos = 0, has = false, m;
  while ((m = re.exec(t))) {
    has ||= HAS_TEXT.test(t.slice(pos, m.index));
    pos = m.index + m[0].length;
    if (m[0] === '.') {
      // The longest abbreviation has 3 letters, so 4 characters before the dot are enough to read it.
      const word = (t.slice(Math.max(0, m.index - 4), m.index).match(/(?<![\p{L}\p{M}])\p{L}{1,3}$/u) || [])[0];
      NEXT_WORD.lastIndex = pos;
      if (word && ABBR.has(word.toLocaleLowerCase('vi')) && NEXT_WORD.test(t)) continue;
    }
    if (has) n++;
    has = false;
  }
  return n + (has || HAS_TEXT.test(t.slice(pos)) ? 1 : 0);
}

// GSM 03.38 default alphabet (3GPP TS 23.038): 7-bit, 160 chars per SMS, 153 per part of a long SMS;
// the extension table costs 2. Any other character (ă â ê ô ơ ư đ, most tone marks, emoji) switches the
// whole message to UCS-2: 70 per SMS, 67 per part, counted in UTF-16 units.
const GSM = new Set("@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà");
const GSM_EXT = new Set('\f^{}\\[~]|€');

export function smsInfo(s) {
  const t = String(s).normalize('NFC');
  let septets = 0, unicode = false;
  for (const ch of t) {
    if (GSM.has(ch)) septets += 1;
    else if (GSM_EXT.has(ch)) septets += 2;
    else { unicode = true; break; }
  }
  const length = unicode ? t.length : septets;
  const [single, multi] = unicode ? [70, 67] : [160, 153];
  const parts = length === 0 ? 0 : length <= single ? 1 : Math.ceil(length / multi);
  return { unicode, length, single, multi, parts, left: (parts <= 1 ? single : parts * multi) - length };
}

export function textStats(s) {
  const t = String(s);
  const words = t.trim() ? t.trim().split(/\s+/u).filter((w) => /[\p{L}\p{N}]/u.test(w)) : [];
  const chars = [...t.normalize('NFC')].length;
  const noSpace = [...t.normalize('NFC').replace(/\s/g, '')].length;
  const sentences = countSentences(t);
  const paragraphs = t.split(/\n\s*\n/).filter((x) => x.trim()).length;
  const lines = t ? t.split('\n').length : 0;
  // Tốc độ đọc trung bình ~200 từ/phút, nói ~130 từ/phút.
  return { words: words.length, chars, noSpace, sentences, paragraphs, lines, readMin: words.length / 200, speakMin: words.length / 130 };
}

export function topWords(s, n = 8) {
  const counts = new Map();
  for (const w of String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []) if (w.length > 1) counts.set(w, (counts.get(w) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
}

export const TRANSFORMS = {
  upper: (s) => s.toLocaleUpperCase('vi'),
  lower: (s) => s.toLocaleLowerCase('vi'),
  title: (s) => s.toLocaleLowerCase('vi').replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('vi')),
  sentence: (s) => s.toLocaleLowerCase('vi').replace(/(^\s*|[.!?…]\s+)(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('vi')),
  strip: stripVietnamese,
  slug: (s) => stripVietnamese(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  spaces: (s) => s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim()
};
