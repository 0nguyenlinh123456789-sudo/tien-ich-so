// Monetization helpers – reads the single central config file.
import M from '../config/monetization.json';
import qrcode from 'qrcode-generator';
import { vietQr, cleanMemo, BANKS } from './vietqr.js';
import { buildAffiliateLink, pickPrefix } from './affiliate-link.js';

export const MONETIZATION = M;

export function wrapAffiliate(url, wrap = true) {
  if (!url) return '#';
  if (!wrap) return url;
  return buildAffiliateLink(url, pickPrefix(url, M.accesstradeDeepLinkPrefixes, M.accesstradeDeepLinkPrefix));
}

/** Offers matching a context (finance | destiny | tools) and language. */
export function offersFor(context, lang = 'vi', limit = 3, tool = null) {
  const ok = (o) => o.url && (!o.lang || o.lang.includes(lang));
  const all = M.topAffiliateOffers || [];
  // Offers made for this exact tool first, then the section-wide ones.
  const list = [
    ...all.filter((o) => ok(o) && tool && o.tools?.includes(tool)),
    ...all.filter((o) => ok(o) && !o.tools && (!o.contexts || o.contexts.includes(context)))
  ];
  return list.slice(0, limit).map((o) => ({ ...o, href: wrapAffiliate(o.url, o.wrapWithAccesstrade !== false) }));
}

export const hasSmartLink = () => Boolean((M.smartLinkUrl || '').trim());


/**
 * Donation block (zero-cost, no sign-up): a static VietQR code generated at build time from
 * monetization.json -> donate { bank, account, name, memo, amounts }. Returns null until the
 * account is filled in, so nothing renders by default.
 */
export function donateInfo() {
  const d = M.donate || {};
  const account = String(d.account || '').replace(/\s/g, '');
  if (!account || !d.bank) return null;
  const bankKey = String(d.bank).trim();
  const row = BANKS.find(([bin, name]) => bin === bankKey || name.toLowerCase() === bankKey.toLowerCase());
  if (!row) return null;
  const [bin, bankName] = row;
  const memo = cleanMemo(d.memo || 'Ung ho Tien Ich So');
  const amounts = (Array.isArray(d.amounts) ? d.amounts : [10000, 20000, 50000]).map(Number).filter((n) => n > 0);
  // Each QR SVG is ~32 KB; inlining 10 of them made every page ~320 KB heavier. They are served once
  // as static files by src/pages/qr/[name].svg.js and shared through the browser cache.
  return { bin, bankName, account, name: String(d.name || '').trim(), memo, amounts, src: qrSrc(0), amountQrs: amounts.map((a) => ({ amount: a, src: qrSrc(a) })) };
}

const qrName = (amount) => (amount > 0 ? `ung-ho-${amount}` : 'ung-ho');
const qrSrc = (amount) => `/qr/${qrName(amount)}.svg`;

/** Static QR files for the donate block: [{ name, svg }]. Empty until the bank account is filled in. */
export function donateQrFiles() {
  const d = donateInfo();
  if (!d) return [];
  return [0, ...d.amounts].map((amount) => {
    const q = qrcode(0, 'M');
    q.addData(vietQr({ bin: d.bin, account: d.account, amount, memo: d.memo }));
    q.make();
    return { name: qrName(amount), svg: q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) };
  });
}

export const donateUrl = () => ((M.donateUrl || '').startsWith('https://') ? M.donateUrl : '');
