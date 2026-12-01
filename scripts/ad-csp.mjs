// Content-Security-Policy that follows monetization.json.
// The strict CSP in public/_headers blocks every third-party ad network (scripts, iframes, pixels,
// beacons). Once any ad snippet is configured, the four directives ads need are opened to https:.
// AdSense additionally needs 'unsafe-eval' (Google's published CSP guidance for ad tags).

const AD_FIELDS = ['bannerScriptUrl', 'inContentAdHtml', 'downloadAdHtml', 'stickyAdHtml'];

export const adsEnabled = (m = {}) => AD_FIELDS.some((k) => String(m[k] || '').trim() !== '');

const RELAX = {
  'script-src': ["'unsafe-inline'", "'unsafe-eval'", 'https:'],
  'frame-src': ['https:'],
  'img-src': ['https:'],
  'connect-src': ['https:']
};

export function relaxCsp(csp) {
  const parts = csp.split(';').map((s) => s.trim()).filter(Boolean);
  const seen = new Set();
  const out = parts.map((d) => {
    const [name, ...vals] = d.split(/\s+/);
    if (!RELAX[name]) return d;
    seen.add(name);
    const set = [...vals];
    for (const v of RELAX[name]) if (!set.includes(v)) set.push(v);
    return [name, ...set].join(' ');
  });
  for (const name of Object.keys(RELAX)) if (!seen.has(name)) out.push([name, "'self'", ...RELAX[name]].join(' '));
  return out.join('; ');
}

/** Rewrites the Content-Security-Policy lines of a Cloudflare `_headers` file. */
export function applyAdCsp(headersText, m) {
  if (!adsEnabled(m)) return headersText;
  return headersText.replace(/^(\s*Content-Security-Policy:\s*)(.+)$/gim, (_, k, v) => k + relaxCsp(v));
}
