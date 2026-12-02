// Trang /bieu-mau-nha-nuoc: lọc và sắp xếp danh mục src/data/official-forms.json, lọc tin "văn bản mới".

// Mẫu có "expires" (yyyy-mm-dd) chỉ hiện đến hết ngày đó, ví dụ mẫu giảm thuế GTGT hết hạn 31/12/2026.
export function activeForms(forms, now = new Date()) {
  const today = now instanceof Date && Number.isFinite(now.getTime())
    ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    : '';
  return (forms || []).filter((f) => !f.expires || !today || f.expires >= today);
}

// Thứ tự nhóm trên trang: nhóm người xem cần nhất lên trước; nhóm lạ xếp cuối theo thứ tự xuất hiện.
export const CATEGORY_ORDER = ['Thuế hộ kinh doanh', 'Kinh doanh', 'Lao động – Bảo hiểm', 'Thuế', 'Cư trú – Hộ tịch'];

/** @returns {{category:string, forms:object[]}[]} */
export function groupForms(forms) {
  const map = new Map();
  for (const f of forms || []) {
    const c = f.category || 'Khác';
    if (!map.has(c)) map.set(c, []);
    map.get(c).push(f);
  }
  const rank = (c) => { const i = CATEGORY_ORDER.indexOf(c); return i === -1 ? CATEGORY_ORDER.length : i; };
  return [...map.entries()].map(([category, list]) => ({ category, forms: list })).sort((a, b) => rank(a.category) - rank(b.category));
}

// Chủ đề của src/data/legal-updates.json mà người dùng phổ thông quan tâm.
const EVERYDAY_TOPICS = ['thue', 'luong', 'baohiem', 'laodong', 'nhadat'];

// Văn bản mới có thể làm đổi biểu mẫu người dân hay dùng: văn bản thuế, hoặc văn bản gắn nhãn biểu mẫu thuộc chủ đề
// thường ngày. Bỏ các văn bản biểu mẫu nội bộ ngành (quân đội, dược, cải cách hành chính…).
export function relevantFormNews(items, limit = 5) {
  return (items || [])
    .filter((i) => {
      const t = Array.isArray(i?.topics) ? i.topics : [];
      return t.includes('thue') || (t.includes('bieumau') && t.some((x) => EVERYDAY_TOPICS.includes(x)));
    })
    .slice(0, limit);
}
