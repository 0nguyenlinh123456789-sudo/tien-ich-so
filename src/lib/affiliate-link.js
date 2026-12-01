// Pure affiliate-link helpers (no config import) so they can be unit-tested with plain Node.

/** UTF-8 safe base64 that works both at build time (Node) and in the browser. */
function base64(s) {
  let bin = '';
  for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b);
  return btoa(bin);
}

/**
 * Accesstrade deep-link prefixes differ per campaign (Shopee ≠ Lazada ≠ Tiki), so the merchant's
 * hostname picks its own prefix first; `fallback` is the legacy single prefix.
 */
export function pickPrefix(url, prefixes = {}, fallback = '') {
  let host = '';
  try { host = new URL(url).hostname; } catch { return String(fallback || '').trim(); }
  const key = Object.keys(prefixes || {}).find((k) => k && (host === k || host.endsWith('.' + k)) && String(prefixes[k] || '').trim());
  return key ? String(prefixes[key]).trim() : String(fallback || '').trim();
}

/**
 * Appends the destination to a deep-link prefix. Accesstrade v6 links end in `url_enc=` and expect
 * base64 (then URI-encoded); older ones end in `url=` and take the plain URI-encoded address.
 */
export function buildAffiliateLink(url, prefix) {
  const p = String(prefix || '').trim();
  if (!url) return '#';
  if (!p) return url;
  return /[?&]url_enc=$/.test(p) ? p + encodeURIComponent(base64(url)) : p + encodeURIComponent(url);
}
