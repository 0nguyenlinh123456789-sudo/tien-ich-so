// studio-1: hợp đồng, báo giá, portfolio của người dùng không bao giờ được in tài khoản của chủ trang làm người nhận tiền.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getTemplates, scrubLegacyPayee, knownBankBin } from '../src/lib/doc-templates.js';
import { renderPortfolio, portfolioFields, PORTFOLIO_STYLES, scrubLegacyPayee as scrubPortfolio } from '../src/lib/portfolio-templates.js';

const M = JSON.parse(readFileSync(new URL('../src/config/monetization.json', import.meta.url), 'utf8'));
const OWNER = [String(M.donate?.account || '').replace(/\s+/g, ''), '105612356699'].filter(Boolean);
const hasOwner = (html) => OWNER.some((acc) => html.includes(acc));
const defaults = (fields) => Object.fromEntries(fields.map((f) => [f.name, f.default ?? '']));

test('payee fields default to empty in every contract and quote template', () => {
  for (const lang of ['vi', 'en']) {
    for (const tp of getTemplates(lang)) {
      for (const f of tp.fields) {
        if (/^pay(Bank|Account|Name)$/.test(f.name)) assert.equal(f.default, '', `${lang}/${tp.id}.${f.name}`);
      }
    }
  }
});

test('no template renders the owner account, with defaults or with emptied payee fields', () => {
  for (const lang of ['vi', 'en']) {
    for (const tp of getTemplates(lang)) {
      const v = defaults(tp.fields);
      for (const vals of [v, { ...v, payBank: '', payAccount: '' }]) {
        const html = tp.render(vals);
        assert.equal(hasOwner(html), false, `${lang}/${tp.id} prints the owner account`);
        assert.equal(/THÔNG TIN CHUYỂN KHOẢN/.test(html), false, `${lang}/${tp.id} prints a payment box with no account`);
        assert.equal(html.includes('img.vietqr.io'), false, `${lang}/${tp.id} calls an external QR image`);
      }
    }
  }
});

test('a user-typed bank and account produce a QR with that account only', () => {
  const tp = getTemplates('vi').find((t) => t.id === 'datcoc');
  const html = tp.render({ ...defaults(tp.fields), payBank: 'VCB', payAccount: '0123 456 789', payName: 'NGUYEN VAN A', deposit: '5000000' });
  assert.ok(html.includes('0123456789'));
  assert.ok(html.includes('<svg'), 'QR drawn locally as SVG');
  assert.ok(html.includes('NGUYEN VAN A'));
  assert.equal(hasOwner(html), false);
});

test('an unrecognised bank name prints the account as text but no QR (no silent VietinBank fallback)', () => {
  assert.equal(knownBankBin('Ngân hàng XYZ'), '');
  assert.equal(knownBankBin(''), '');
  assert.equal(knownBankBin('VietinBank'), '970415');
  assert.equal(knownBankBin('ctg'), '970415');
  assert.equal(knownBankBin('Vietcombank'), '970436');
  const tp = getTemplates('vi').find((t) => t.id === 'datcoc');
  const html = tp.render({ ...defaults(tp.fields), payBank: 'Ngân hàng XYZ', payAccount: '0123456789', deposit: '5000000' });
  assert.ok(html.includes('0123456789'));
  assert.equal(html.includes('<svg'), false);
});

test('bank names only produce a QR on an exact match, never a substring guess', () => {
  // Mỗi trường hợp dưới đây từng ra mã QR của ngân hàng khác qua resolveBankBin() so khớp chuỗi con.
  assert.equal(knownBankBin('Việt Á'), '970427', 'Việt Á is VietABank, not BVBank');
  assert.equal(knownBankBin('Viet A Bank'), '970427');
  for (const vague of ['Viet', 'vi', 'ba', 'Bank', 'Cake by VPBank', 'acb bank xyz', 'Ngân hàng']) {
    assert.equal(knownBankBin(vague), '', `"${vague}" must not resolve to a bank`);
  }
  assert.equal(knownBankBin('Bản Việt'), '970454');
  assert.equal(knownBankBin('Ngân hàng TMCP Vietcombank'), '970436');
  assert.equal(knownBankBin('Vietcombank - CN Hà Nội'), '970436');
  assert.equal(knownBankBin('MB Bank'), '970422');
  assert.equal(knownBankBin('970427'), '970427');
  const tp = getTemplates('vi').find((t) => t.id === 'datcoc');
  const html = tp.render({ ...defaults(tp.fields), payBank: 'Cake by VPBank', payAccount: '0123456789', deposit: '5000000' });
  assert.ok(html.includes('0123456789'));
  assert.equal(html.includes('<svg'), false, 'no QR for a bank name that is not an exact match');
});

test('portfolio uses the same exact bank match (no QR for a vague bank name)', () => {
  const base = defaults(portfolioFields('vi'));
  const id = PORTFOLIO_STYLES[0].id;
  for (const vague of ['Viet', 'Bank', 'Cake by VPBank']) {
    const html = renderPortfolio(id, { ...base, bankName: vague, bankAccount: '0123456789' }, {}, 'vi');
    assert.equal(html.includes('pf-checkout-sec'), false, `"${vague}" must not get a checkout QR`);
  }
  const exact = renderPortfolio(id, { ...base, bankName: 'Việt Á', bankAccount: '0123456789' }, {}, 'vi');
  assert.ok(exact.includes('pf-checkout-sec') && exact.includes('0123456789'));
});

test('saved values holding the old default payee are scrubbed, user values are kept', () => {
  const r = scrubLegacyPayee({ payBank: 'VietinBank', payAccount: '105612356699', aName: 'A' });
  assert.equal(r.changed, true);
  assert.deepEqual(r.values, { payBank: '', payAccount: '', aName: 'A' });
  const own = scrubLegacyPayee({ payBank: 'VietinBank', payAccount: '0011223344' });
  assert.equal(own.changed, false);
  assert.equal(own.values.payAccount, '0011223344');
  const p = scrubPortfolio({ bankName: 'VietinBank', bankAccount: '1056 1235 6699', name: 'My' });
  assert.deepEqual(p.values, { bankName: '', bankAccount: '', name: 'My' });
});

test('every portfolio style renders without the owner account when bank fields are default or empty', () => {
  const fields = portfolioFields('vi');
  for (const f of fields) if (/^bank(Name|Account|Holder)$/.test(f.name)) assert.equal(f.default, '', f.name);
  for (const lang of ['vi', 'en']) {
    const v = defaults(portfolioFields(lang));
    for (const st of PORTFOLIO_STYLES) {
      const html = renderPortfolio(st.id, { ...v, bankName: '', bankAccount: '' }, {}, lang);
      assert.equal(hasOwner(html), false, `${lang}/${st.id}`);
      assert.equal(html.includes('pf-checkout-sec'), false, `${lang}/${st.id} shows a checkout with no account`);
    }
  }
  const html = renderPortfolio(PORTFOLIO_STYLES[0].id, { ...defaults(fields), bankName: 'MB', bankAccount: '0999888777', bankHolder: 'TRAN HA MY' }, {}, 'vi');
  assert.ok(html.includes('pf-checkout-sec') && html.includes('0999888777') && html.includes('TRAN HA MY'));
  assert.equal(hasOwner(html), false);
});
