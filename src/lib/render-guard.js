// Skip redundant re-renders of live-calculating tools.
//
// These tools rebuild their whole result (out.innerHTML = …) on every `input` and `change` event of the form.
// A `change` event also fires when a text field loses focus, which happens on the mousedown of the next thing the
// visitor presses. If that thing is a button or link inside the result, the result is replaced between mousedown
// and mouseup, the pressed element no longer exists and the browser never fires `click`: the first tap is lost
// (measured: mousedown>BUTTON, change>INPUT, blur, mouseup>BUTTON, no click). Nothing had changed since the
// `input` event that already rendered those values, so the fix is simply not to render again.

/** Everything the visitor can set in the form, as one string (every control, named or not; files excluded). */
export function formStateKey(form) {
  const els = form?.elements ? [...form.elements] : [...(form?.querySelectorAll?.('input,select,textarea') || [])];
  return els.map((el, i) => {
    if (el.type === 'file' || el.type === 'submit' || el.type === 'button' || el.type === 'reset') return '';
    const v = el.type === 'checkbox' || el.type === 'radio' ? (el.checked ? '1' : '0') : String(el.value ?? '');
    return `${i}:${el.name || ''}=${v}`;
  }).join('\u0001');
}

/**
 * Wrap `calc` for use as the form's `input` / `change` listener: it runs only when the form state differs from
 * the state at its previous run, or when the result was re-rendered by someone else in between (a direct calc()
 * after "Đặt lại", a mode switch…), which is detected by the result's first node having been replaced. So a
 * skipped call can never leave a stale result on screen.
 * @param {HTMLFormElement} form
 * @param {HTMLElement} out   the element whose content calc rebuilds
 * @param {(e?: Event) => void} calc
 */
export function guardRender(form, out, calc) {
  let lastKey = null;
  let lastNode = null;
  return function onEdit(e) {
    if (lastNode && out.firstChild === lastNode && formStateKey(form) === lastKey) return;
    calc(e);
    // After calc: it may normalise or disable fields, and it may leave the old result in place (invalid input).
    lastKey = formStateKey(form);
    lastNode = out.firstChild;
  };
}
