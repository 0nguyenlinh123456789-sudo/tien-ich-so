// Lưu & chia sẻ trạng thái cho các công cụ tính trực tiếp (điểm trung bình môn, GPA, IELTS).
// Dựa trên form-state.js: cùng định dạng query (?ten=gia-tri), khôi phục bằng bindToolForm. Bổ sung:
//  - tự lưu vào localStorage của trình duyệt (không gửi đi đâu) và nút "Xóa dữ liệu đã lưu";
//  - nút "Sao chép link" tạo link chứa dữ liệu đang nhập mà không đổi thanh địa chỉ;
//  - mở bằng link chia sẻ thì KHÔNG ghi đè dữ liệu đã lưu của người xem.
import { parseNum } from '../lib/format.js';
import { bindToolForm } from './form-state.js';

/** Chuỗi query của form – cùng quy tắc với writeUrl() trong form-state.js (bỏ file, data-no-url, ô trống). */
export function formQuery(form) {
  const p = new URLSearchParams();
  for (const el of form.elements) {
    if (!el.name || el.type === 'file' || el.dataset.noUrl !== undefined) continue;
    if (el.type === 'radio' && !el.checked) continue;
    if (el.type === 'checkbox') { if (el.checked) p.set(el.name, '1'); continue; }
    if (el.value !== '') p.set(el.name, el.dataset.money !== undefined ? String(parseNum(el.value)) : el.value);
  }
  return p.toString();
}

export const store = {
  get(key) { try { return localStorage.getItem(key) || ''; } catch { return ''; } },
  set(key, val) { try { localStorage.setItem(key, val); return true; } catch { return false; } },
  del(key) { try { localStorage.removeItem(key); } catch { /* storage bị chặn: bỏ qua */ } },
};

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

const MAX_LINK = 1900; // giới hạn an toàn cho link dán qua Zalo/Messenger

/**
 * @param {HTMLElement} root   phần tử [data-tool]; chứa form và (tùy chọn) [data-st-copy], [data-st-clear], [data-st-note]
 * @param {HTMLFormElement} form
 * @param {{ key: string, persist?: boolean, lang?: 'vi'|'en', onRun: (source: 'link'|'saved'|'none') => void, shortQuery?: () => string }} opts
 *   onRun chạy đúng 1 lần sau khi khôi phục; shortQuery: query rút gọn (vd bỏ tên môn) dùng khi link quá dài.
 * @returns {{ source: string, save: () => void }}
 */
export function bindStudyForm(root, form, opts) {
  const vi = opts.lang !== 'en';
  const persist = opts.persist !== false;
  const path = () => location.pathname + location.hash;
  const params = new URLSearchParams(location.search);
  const fromLink = [...params.keys()].some((k) => form.elements.namedItem(k));
  let source = fromLink ? 'link' : 'none';
  if (!fromLink && persist) {
    const saved = store.get(opts.key);
    if (saved) { history.replaceState(null, '', location.pathname + '?' + saved + location.hash); source = 'saved'; }
  }
  form.dataset.autorun = 'true';
  bindToolForm(form, () => opts.onRun(source));
  if (source === 'saved') history.replaceState(null, '', path());
  // Enter trong ô nhập làm form-state ghi query lên thanh địa chỉ: trả lại URL gọn để lần tải sau không bị coi là link chia sẻ.
  form.addEventListener('submit', () => { if (source !== 'link') history.replaceState(null, '', path()); });

  const note = root.querySelector('[data-st-note]');
  const say = (msg) => { if (note) note.textContent = msg; };
  const idle = () => {
    if (source === 'link') {
      say(vi ? 'Đang xem dữ liệu từ link chia sẻ; thay đổi ở đây không ghi đè dữ liệu đã lưu trên máy bạn. ' : 'Viewing data from a shared link; changes here do not overwrite your saved data. ');
      if (note && persist) {
        const a = document.createElement('a');
        a.className = 'font-semibold text-brand-700 underline';
        a.href = location.pathname;
        a.textContent = vi ? 'Mở dữ liệu của tôi' : 'Open my data';
        note.append(a);
      }
    } else if (persist) say(vi ? 'Tự lưu trên trình duyệt này, không gửi đi đâu.' : 'Saved in this browser only; nothing is sent anywhere.');
    else say('');
  };
  idle();

  const save = () => { if (persist && source !== 'link') store.set(opts.key, formQuery(form)); };

  root.querySelector('[data-st-copy]')?.addEventListener('click', async () => {
    let qs = formQuery(form), short = false;
    const base = location.origin + location.pathname;
    if ((base + '?' + qs).length > MAX_LINK && opts.shortQuery) { qs = opts.shortQuery(); short = true; }
    const ok = await copyText(base + (qs ? '?' + qs : ''));
    say(ok
      ? (vi ? `Đã sao chép link${short ? ' (bỏ tên môn cho ngắn)' : ''}. Ai mở link sẽ thấy đúng số liệu này.` : `Link copied${short ? ' (course names omitted to keep it short)' : ''}. Anyone opening it sees these numbers.`)
      : (vi ? 'Không sao chép được, hãy thử lại.' : 'Could not copy, please try again.'));
    setTimeout(idle, 5000);
  });

  const clearBtn = root.querySelector('[data-st-clear]');
  if (clearBtn) {
    if (!persist || source === 'link') clearBtn.hidden = true;
    // Xóa là không hoàn tác được (mất toàn bộ môn, điểm đã nhập): phải bấm hai lần.
    twoStepButton(clearBtn, () => { store.del(opts.key); location.href = location.pathname; }, {
      confirmText: vi ? 'Bấm lần nữa để xóa' : 'Press again to clear',
      onArm: () => say(vi ? 'Thao tác này xóa toàn bộ dữ liệu đã lưu của công cụ trên trình duyệt này và không hoàn tác được.' : 'This removes everything this tool saved in this browser and cannot be undone.'),
      onDisarm: idle
    });
  }
  return { source, save };
}

/**
 * Two-step confirmation on a button, no dialog: the first press only arms it (label becomes `confirmText`,
 * data-armed is set) and the action runs on a second press within `ms`; otherwise the button returns to normal.
 * @param {HTMLElement} btn
 * @param {() => void} action
 * @param {{ confirmText: string, ms?: number, onArm?: () => void, onDisarm?: () => void }} o
 */
export function twoStepButton(btn, action, o) {
  const ms = o.ms ?? 5000;
  let armed = false;
  let timer = 0;
  let label = '';
  const disarm = (silent) => {
    if (!armed) return;
    armed = false;
    clearTimeout(timer);
    btn.textContent = label;
    btn.removeAttribute('data-armed');
    if (!silent) o.onDisarm?.();
  };
  btn.addEventListener('click', () => {
    if (armed) { disarm(true); action(); return; }
    armed = true;
    label = btn.textContent;
    btn.textContent = o.confirmText;
    btn.setAttribute('data-armed', '');
    o.onArm?.();
    timer = setTimeout(() => disarm(false), ms);
  });
}
