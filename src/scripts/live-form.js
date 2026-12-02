// Shareable URL + remembered inputs for tools that recalculate on every keystroke (no submit button).
// Companion of form-state.js: same query format (money fields as plain digits, checkbox = 1, radio = value),
// so a link made here looks like one made by bindToolForm. form-state.js keeps its submit-driven flow.
import { parseNum } from '../lib/format.js';
import { formatMoneyInput } from './form-state.js';

const fieldsOf = (form) => [...form.elements].filter((el) => el.name && el.type !== 'file' && el.type !== 'submit' && el.type !== 'button' && el.dataset.noUrl === undefined);

/** Current form values as URLSearchParams. Empty text fields are left out unless their default was non-empty. */
export function serializeForm(form) {
  const p = new URLSearchParams();
  for (const el of fieldsOf(form)) {
    if (el.type === 'radio') { if (el.checked) p.set(el.name, el.value); continue; }
    if (el.type === 'checkbox') { if (el.checked) p.set(el.name, '1'); else if (el.defaultChecked) p.set(el.name, '0'); continue; }
    const v = String(el.value ?? '');
    if (v === '') { if (el.defaultValue) p.set(el.name, ''); continue; }
    p.set(el.name, el.dataset.money !== undefined ? String(Math.round(parseNum(v))) : v);
  }
  return p;
}

/**
 * Write params into the form. Unknown names are ignored; a radio group or <select> only changes when the value is
 * one of its options, so a mistyped or stale link never leaves a group empty. Values are only ever assigned to
 * form controls (never inserted as HTML). Returns true when at least one field was set.
 */
export function applyParams(form, params) {
  const els = fieldsOf(form);
  let hit = false;
  for (const el of els) {
    if (!params.has(el.name)) continue;
    const v = String(params.get(el.name) ?? '').slice(0, 60);
    if (el.type === 'radio') {
      if (!els.some((r) => r.type === 'radio' && r.name === el.name && r.value === v)) continue;
      el.checked = el.value === v;
    } else if (el.type === 'checkbox') {
      el.checked = v === '1';
    } else if (el.options) {
      if (![...el.options].some((o) => o.value === v)) continue;
      el.value = v;
    } else {
      el.value = el.dataset.money !== undefined ? formatMoneyInput(v) : v;
    }
    hit = true;
  }
  return hit;
}

/**
 * Restore inputs (URL first, then this browser's saved copy), then keep the URL and the saved copy in step
 * with every edit. The URL is only rewritten after the visitor changes something.
 * @param {HTMLFormElement} form
 * @param {{ key?: string, remember?: boolean, delay?: number }} [opts] key: storage key; remember=false on
 *   pages that open with their own numbers (record pages), so a saved copy never replaces them.
 * @returns {{ restored: ''|'url'|'saved', save: () => void, reset: () => void }}
 */
export function bindLiveForm(form, opts = {}) {
  const { key = '', remember = true, delay = 300 } = opts;
  const storeKey = key ? `tis:form:${key}` : '';
  let restored = '';
  if (applyParams(form, new URLSearchParams(location.search))) restored = 'url';
  else if (remember && storeKey) {
    try {
      const saved = localStorage.getItem(storeKey);
      if (saved && applyParams(form, new URLSearchParams(saved))) restored = 'saved';
    } catch { /* storage blocked: the form just starts from its defaults */ }
  }
  const setUrl = (qs) => {
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch { /* ignore */ }
  };
  const save = () => {
    const qs = serializeForm(form).toString();
    setUrl(qs);
    if (remember && storeKey) { try { localStorage.setItem(storeKey, qs); } catch { /* ignore */ } }
  };
  let timer;
  const onEdit = () => { clearTimeout(timer); timer = setTimeout(save, delay); };
  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);
  const reset = () => {
    clearTimeout(timer);
    form.reset();
    if (storeKey) { try { localStorage.removeItem(storeKey); } catch { /* ignore */ } }
    setUrl('');
  };
  return { restored, save, reset };
}
