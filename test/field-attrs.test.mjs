// Bàn phím và tự điền cho ô nhập của CV, hợp đồng, portfolio (mob-7).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fieldInputAttrs, fieldAttrString } from '../src/lib/field-attrs.js';
import { getTemplates } from '../src/lib/doc-templates.js';
import { portfolioFields } from '../src/lib/portfolio-templates.js';

test('CV contact fields get the right keyboard and autofill hints', () => {
  const cv = getTemplates('vi').find((t) => t.group === 'cv');
  const of = (name) => fieldInputAttrs(cv.fields.find((f) => f.name === name));
  assert.deepEqual(of('fullName'), { type: 'text', autocomplete: 'name' });
  assert.deepEqual(of('title'), { type: 'text', autocomplete: 'organization-title' });
  assert.deepEqual(of('email'), { type: 'email', inputmode: 'email', autocomplete: 'email' });
  assert.deepEqual(of('phone'), { type: 'tel', inputmode: 'tel', autocomplete: 'tel' });
  assert.deepEqual(of('address'), { type: 'text', autocomplete: 'street-address' });
  assert.deepEqual(of('website'), { type: 'text', inputmode: 'url', autocomplete: 'url' });
  assert.deepEqual(of('skills'), { type: 'text' });
});

test('portfolio fields: email, phone, bank account and payment link', () => {
  const fields = portfolioFields('vi');
  const of = (name) => fieldInputAttrs(fields.find((f) => f.name === name));
  assert.deepEqual(of('name'), { type: 'text', autocomplete: 'name' });
  assert.deepEqual(of('email'), { type: 'email', inputmode: 'email', autocomplete: 'email' });
  assert.deepEqual(of('bookingPhone'), { type: 'tel', inputmode: 'tel', autocomplete: 'tel' });
  assert.deepEqual(of('bankAccount'), { type: 'text', inputmode: 'numeric', autocomplete: 'off' });
  assert.deepEqual(of('paymentLink'), { type: 'text', inputmode: 'url', autocomplete: 'off' });
  assert.deepEqual(of('bankHolder'), { type: 'text' });
});

test('contract fields: numbers, money typed as text, party phone numbers, dates', () => {
  const all = getTemplates('vi').filter((t) => t.group !== 'cv');
  const field = (id, name) => all.find((t) => t.id === id).fields.find((f) => f.name === name);
  assert.deepEqual(fieldInputAttrs(field('thuenha', 'rent')), { type: 'text', inputmode: 'decimal' });
  assert.deepEqual(fieldInputAttrs(field('thuenha', 'term')), { type: 'number', inputmode: 'decimal' });
  assert.deepEqual(fieldInputAttrs(field('thuenha', 'aPhone')), { type: 'tel', inputmode: 'tel' });
  assert.deepEqual(fieldInputAttrs(field('thuenha', 'signDate')), { type: 'date' });
  assert.deepEqual(fieldInputAttrs(field('thuenha', 'payAccount')), { type: 'text', inputmode: 'numeric', autocomplete: 'off' });
  assert.deepEqual(fieldInputAttrs(field('thuenha', 'aName')), { type: 'text' }, 'a party name is not the visitor’s own name');
  // Mọi ô kiểu number đều có bàn phím số; không ô nào của hợp đồng được gợi ý tên/email của người đang dùng máy.
  for (const tp of all) for (const f of tp.fields) {
    const a = fieldInputAttrs(f);
    if (f.type === 'number') assert.equal(a.inputmode, 'decimal', `${tp.id}.${f.name}`);
    assert.ok(!['name', 'email', 'tel'].includes(a.autocomplete || ''), `${tp.id}.${f.name}`);
  }
});

test('explicit settings on a field win over the guesses', () => {
  assert.deepEqual(fieldInputAttrs({ name: 'phone', type: 'text', inputmode: 'numeric', autocomplete: 'off' }), { type: 'text', inputmode: 'numeric', autocomplete: 'off' });
  assert.deepEqual(fieldInputAttrs({ name: 'x', default: '12a' }), { type: 'text' });
  assert.deepEqual(fieldInputAttrs({ name: 'x', default: '' }), { type: 'text' });
  assert.deepEqual(fieldInputAttrs(), { type: 'text' });
});

test('fieldAttrString renders safe attribute text only', () => {
  assert.equal(fieldAttrString({ name: 'email' }), ' type="email" inputmode="email" autocomplete="email"');
  assert.equal(fieldAttrString({ name: 'note' }), ' type="text"');
  assert.equal(fieldAttrString({ name: 'x', autocomplete: '"><script>' }), ' type="text"');
});
