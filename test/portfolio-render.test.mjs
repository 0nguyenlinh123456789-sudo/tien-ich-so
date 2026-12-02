// Mọi mẫu portfolio (xem trước có sửa trực tiếp và bản xuất) phải dựng ra HTML mà mọi <script> nội tuyến đều đúng cú pháp.
// Một chỗ chèn sai (vd. String.replace với "$'" trong nội dung) làm hỏng script đặt gói/QR trong file xuất.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPortfolio, portfolioFields, PORTFOLIO_STYLES } from '../src/lib/portfolio-templates.js';

const inlineScripts = (html) => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(([, attrs]) => !/\bsrc=/.test(attrs) && !/type="application\/(?:ld\+)?json"/.test(attrs))
  .map(([, , code]) => code);

test('every portfolio style × edit on/off renders with syntactically valid inline scripts', () => {
  let scripts = 0;
  for (const lang of ['vi', 'en']) {
    const base = Object.fromEntries(portfolioFields(lang).map((f) => [f.name, f.default ?? '']));
    // Giá trị có ký tự đặc biệt của String.replace và của HTML/JS.
    const tricky = { ...base, name: "Lê $' O'Brien $& </script>", bio: 'Dòng 1 $1 $$ `x` ${y}\nDòng 2 "quoted"', bankName: 'Vietcombank', bankAccount: '0123456789', bankHolder: 'LE VAN A' };
    for (const st of PORTFOLIO_STYLES) for (const edit of [false, true]) {
      const html = renderPortfolio(st.id, tricky, [], lang, { edit });
      assert.ok(html.includes('</html>') || html.includes('</body>'), `${lang}/${st.id}: incomplete document`);
      for (const code of inlineScripts(html)) {
        scripts++;
        assert.doesNotThrow(() => new Function(code), `${lang}/${st.id} edit=${edit}: inline script does not parse`);
      }
    }
  }
  assert.ok(scripts > PORTFOLIO_STYLES.length, `checked ${scripts} scripts`);
});
