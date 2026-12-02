// Every export button (format.js downloadBlob, CV, forms, portfolio, QR) goes through gate().
// The download or print runs at once, inside the user's own click: nothing waits, counts down or asks first.
// Afterwards a small non-modal note (#dl-gate in Layout: "Xong. Thấy hữu ích? Ủng hộ") may show, at most
// once per browser session. It has no ads, closes with × and hides by itself.
// On phones the note is not an overlay (audit mob-6): it is moved into the page flow, right after the card
// that holds the pressed button, so it can never sit on top of a result value. Wider screens keep the corner note.
const NOTE_KEY = 'tis_support_note_v1';
const NOTE_MS = 12000;
const PHONE = '(max-width: 639px)';

// The element the visitor pressed last (capture phase, so it is known before the button's own handler runs).
let lastPress = null;
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('click', (ev) => { lastPress = ev.target; }, true);
}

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

/** True on a phone-width screen. No matchMedia (tests, old browsers) → false. */
export function isPhone(win) {
  try { return Boolean(win && typeof win.matchMedia === 'function' && win.matchMedia(PHONE).matches); } catch { return false; }
}

/**
 * The block the note goes after on a phone: the card / form / section inside <main> that holds the pressed
 * element. null (nothing pressed, or pressed outside <main>) → the note stays where the layout put it.
 */
export function inlineAnchor(target) {
  if (!target || typeof target.closest !== 'function' || !target.closest('main')) return null;
  return target.closest('.card, [data-monetized], form, section, article') || null;
}

function showNote(el, anchor) {
  if (el.classList) {
    if (anchor && typeof anchor.insertAdjacentElement === 'function') {
      anchor.insertAdjacentElement('afterend', el);
      el.classList.add('dl-inline');
    } else {
      el.classList.remove('dl-inline');
    }
  }
  el.hidden = false;
  const close = () => { el.hidden = true; };
  const btn = el.querySelector('[data-dl-close]');
  if (btn) btn.onclick = close;
  const t = setTimeout(close, NOTE_MS);
  if (t && typeof t.unref === 'function') t.unref();
}

/** Runs the export immediately, then maybe shows the once-per-session support note. env is for tests. */
export function gate(run, env = {}) {
  // Read the pressed element first: saving a file clicks a temporary <a>, which would replace it.
  const target = 'target' in env ? env.target : lastPress;
  const result = run();
  try {
    const doc = 'document' in env ? env.document : (typeof document !== 'undefined' ? document : null);
    const el = doc && doc.getElementById('dl-gate');
    if (el && claimSupportNote('storage' in env ? env.storage : sessionStore())) {
      const win = 'window' in env ? env.window : (typeof window !== 'undefined' ? window : null);
      showNote(el, isPhone(win) ? inlineAnchor(target) : null);
    }
  } catch {}
  return result;
}
