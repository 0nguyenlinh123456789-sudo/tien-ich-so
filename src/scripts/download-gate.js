// Every export button (format.js downloadBlob, CV, forms, portfolio, QR) goes through gate().
// The download or print runs at once, inside the user's own click: nothing waits, counts down or asks first.
// Afterwards a small non-modal note (#dl-gate in Layout: "Xong. Thấy hữu ích? Ủng hộ") may show, at most
// once per browser session. It has no ads, closes with × and hides by itself.
const NOTE_KEY = 'tis_support_note_v1';
const NOTE_MS = 12000;

/** True only the first time in this browser session. Blocked or missing storage → false (never nag). */
export function claimSupportNote(store) {
  try {
    if (!store || store.getItem(NOTE_KEY)) return false;
    store.setItem(NOTE_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

function sessionStore() {
  try { return globalThis.sessionStorage || null; } catch { return null; }
}

function showNote(el) {
  el.hidden = false;
  const close = () => { el.hidden = true; };
  const btn = el.querySelector('[data-dl-close]');
  if (btn) btn.onclick = close;
  const t = setTimeout(close, NOTE_MS);
  if (t && typeof t.unref === 'function') t.unref();
}

/** Runs the export immediately, then maybe shows the once-per-session support note. env is for tests. */
export function gate(run, env = {}) {
  const result = run();
  try {
    const doc = 'document' in env ? env.document : (typeof document !== 'undefined' ? document : null);
    const el = doc && doc.getElementById('dl-gate');
    if (el && claimSupportNote('storage' in env ? env.storage : sessionStore())) showNote(el);
  } catch {}
  return result;
}
