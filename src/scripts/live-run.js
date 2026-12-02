// Form tính ngay khi gõ + vẫn lưu thông số lên URL để chia sẻ, dựa hoàn toàn trên form-state.js
// (cùng định dạng query, cùng cách khôi phục). Không tự viết cơ chế URL riêng.
import { bindToolForm, readForm } from './form-state.js';

/**
 * @param {HTMLFormElement} form
 * @param {(data: object) => void} onRun   gọi mỗi lần gõ, khi tải trang (kể cả mở link có thông số) và khi bấm nút gửi form (nếu có)
 * @param {{ delay?: number, keepDefaults?: boolean }} [opts]
 *   delay: độ trễ ghi URL (ms) – gõ liên tục không gọi history.replaceState dồn dập (Safari giới hạn 100 lần/30 giây);
 *          rời ô nhập thì ghi ngay.
 *   keepDefaults: true = link thiếu ô nào thì ô đó giữ giá trị mặc định (dành cho form nhận link rút gọn như ?cur=JPY).
 * @returns {{ sync: () => void }}         sync(): ghi ngay thông số hiện tại lên URL (vd khi đổi chế độ của công cụ)
 */
export function bindLiveForm(form, onRun, opts = {}) {
  const delay = opts.delay ?? 800;
  // Link do form-state.js ghi không chứa ô tick đang bỏ trống và ô nhập đang để trống. Khi link có thông số của
  // form này, bỏ tick và xóa giá trị mặc định của các ô không có trong link, để restore() của form-state.js dựng lại
  // đúng trạng thái người gửi đã thấy (vd "góp mỗi tháng" để trống thì không quay về số mặc định).
  const q = new URLSearchParams(location.search);
  const els = [...form.elements].filter((el) => el.name);
  if (els.some((el) => el.type !== 'checkbox' && el.type !== 'radio' && q.has(el.name))) {
    els.forEach((el) => {
      if (el.type === 'checkbox') el.checked = false;
      else if (!opts.keepDefaults && el.tagName === 'INPUT' && ['text', 'number', 'tel', 'search'].includes(el.type) && !q.has(el.name)) el.value = '';
    });
  }
  form.dataset.autorun = 'true';
  bindToolForm(form, onRun);
  let timer = 0;
  const sync = () => {
    clearTimeout(timer);
    timer = 0;
    // Nhờ handler submit của form-state.js ghi URL; chỉ chặn việc cuộn tới khung kết quả vì người dùng đang gõ.
    const sec = form.closest('[data-tool]')?.querySelector('[data-monetized]');
    if (sec) sec.scrollIntoView = () => {};
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    if (sec) delete sec.scrollIntoView;
  };
  form.addEventListener('input', () => {
    onRun(readForm(form));
    clearTimeout(timer);
    timer = setTimeout(sync, delay);
  });
  // Rời ô nhập (vd để bấm nút chia sẻ) khi còn thay đổi chưa ghi: ghi ngay để link luôn khớp kết quả đang hiện.
  form.addEventListener('focusout', () => { if (timer) sync(); });
  return { sync };
}
