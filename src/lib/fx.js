// Thời điểm cập nhật tỷ giá trong src/data/fx.json (trường `updated`).
// Feed XML của Vietcombank ghi giờ Việt Nam dạng "M/D/YYYY h:mm:ss AM|PM" (vd "12/1/2026 6:55:24 PM");
// khi feed không có giờ, scripts/fetch-fx.mjs ghi ISO (new Date().toISOString()).
// Không dùng new Date('12/1/2026 ...'): chuỗi đó bị hiểu theo múi giờ của máy build (UTC trên CI).

const VN_OFFSET_MS = 7 * 3600 * 1000; // Việt Nam UTC+7, không đổi giờ theo mùa.
const pad = (n) => String(n).padStart(2, '0');

/** @returns {{ ms: number, y: number, mo: number, d: number, h: number, mi: number } | null} giờ Việt Nam + epoch ms */
export function parseFxTime(s) {
  const str = String(s ?? '').trim();
  const m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)$/i);
  if (m) {
    const mo = +m[1], d = +m[2], y = +m[3], mi = +m[5], sec = +(m[6] || 0);
    let h = +m[4];
    if (mo < 1 || mo > 12 || d < 1 || d > 31 || h < 1 || h > 12 || mi > 59 || sec > 59) return null;
    const pm = m[7].toUpperCase() === 'PM';
    if (h === 12) h = pm ? 12 : 0;
    else if (pm) h += 12;
    const ms = Date.UTC(y, mo - 1, d, h, mi, sec) - VN_OFFSET_MS;
    if (new Date(ms + VN_OFFSET_MS).getUTCDate() !== d) return null; // vd 2/31
    return { ms, y, mo, d, h, mi };
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(str)) {
    const ms = Date.parse(str);
    if (!Number.isFinite(ms)) return null;
    const v = new Date(ms + VN_OFFSET_MS);
    return { ms, y: v.getUTCFullYear(), mo: v.getUTCMonth() + 1, d: v.getUTCDate(), h: v.getUTCHours(), mi: v.getUTCMinutes() };
  }
  return null;
}

/** vi: "18:55 01/12/2026"; en: "2026-12-01 18:55" (tránh nhầm ngày/tháng). Giờ Việt Nam; '' nếu không đọc được. */
export function formatFxTime(s, lang = 'vi') {
  const t = parseFxTime(s);
  if (!t) return '';
  return lang === 'en' ? `${t.y}-${pad(t.mo)}-${pad(t.d)} ${pad(t.h)}:${pad(t.mi)}` : `${pad(t.h)}:${pad(t.mi)} ${pad(t.d)}/${pad(t.mo)}/${t.y}`;
}
