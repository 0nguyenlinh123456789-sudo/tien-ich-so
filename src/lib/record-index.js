// Which programmatic record pages search engines should index, and which records the "ví dụ tính sẵn"
// lists show. Pure functions (no app imports): used by routes.js, SectionPage, HomePage and astro.config.mjs.
//
// A record is kept out of the index (robots noindex + no sitemap entry + never listed) when
//   - its JSON carries `"noindex": true` (the site owner's switch for thin pages), or
//   - it is about one calendar day or month that has already passed (lunar / good-day pages).
// The page itself is still built, so old links keep working.

/** Tools whose record pages describe one calendar day or one calendar month. */
export const DATE_BOUND_TOOLS = new Set(['lunar', 'goodday']);

const pad2 = (n) => String(n).padStart(2, '0');

/** Today's date in Việt Nam (UTC+7) as 'YYYY-MM-DD'. The build machine may run in another time zone. */
export function vnToday(now = new Date()) {
  return new Date(now.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

/**
 * Last calendar day a date-bound record is about ('YYYY-MM-DD'), or null when the record is not date-bound.
 * Params seen in the data: lunar day {d, m, y}, lunar month {m, y}, good days {month, year[, day]}.
 */
export function recordEndDate(record) {
  if (!record || !DATE_BOUND_TOOLS.has(record.tool)) return null;
  const p = record.params || {};
  const y = Number(p.year ?? p.y);
  const m = Number(p.month ?? p.m);
  const d = Number(p.day ?? p.d);
  if (!Number.isInteger(y) || y < 1900 || y > 2200 || !Number.isInteger(m) || m < 1 || m > 12) return null;
  const lastOfMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const day = Number.isInteger(d) && d >= 1 && d <= lastOfMonth ? d : lastOfMonth;
  return `${y}-${pad2(m)}-${pad2(day)}`;
}

/** True once the day (or the whole month) the record is about lies before `today`. */
export function isExpiredRecord(record, today = vnToday()) {
  const end = recordEndDate(record);
  return Boolean(end) && end < today;
}

/** True when the record page must carry robots noindex and stay out of the sitemap and of every list. */
export function isNoindexRecord(record, today = vnToday()) {
  return record?.noindex === true || isExpiredRecord(record, today);
}

/**
 * Records another page may link to: everything except noindexed and date-expired ones. Used for the "ngày liền
 * kề" links of lunar day pages (seo-content.js) and the day links of the lunar calendar (LunarTool.astro), which
 * otherwise kept pointing at day pages whose date has passed.
 */
export function liveRecords(records, today = vnToday()) {
  return (records || []).filter((r) => r && !isNoindexRecord(r, today));
}
export const liveSlugs = (records, today = vnToday()) => liveRecords(records, today).map((r) => r.slug);

/** Records of one tool that differ only in their numbers share a family: "tien-nuoc-ha-noi-#-m#". */
export function recordFamily(record) {
  return `${record.tool}:${String(record.slug || '').replace(/\d+/g, '#')}`;
}

const natural = (a, b) => String(a.slug).localeCompare(String(b.slug), 'en', { numeric: true });

/** n items spread evenly over a list, keeping its order: the middle of n equal slices (n = 1 gives the median, not an extreme). */
export function spread(list, n) {
  if (n <= 0) return [];
  if (list.length <= n) return [...list];
  const out = [];
  for (let i = 0; i < n; i++) out.push(list[Math.floor(((i + 0.5) * list.length) / n)]);
  return out;
}

const interleave = (lists) => {
  const out = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length) out.push(l[i]);
  return out;
};

/** How many pre-computed pages a tool page shows before the collapsed "Xem thêm ví dụ" block. */
export const TOOL_EXAMPLES_VISIBLE = 24;

/**
 * Every live (indexable) record of ONE tool, for that tool's own page: the varied pick first (the part shown
 * openly, TOOL_EXAMPLES_VISIBLE items), then all remaining live records in natural slug order (rendered inside a
 * collapsed <details>). Nothing live is left out, so no indexable record page is an orphan; noindexed and
 * date-expired records are never returned.
 */
export function toolPageRecords(records, { toolOrder = [], today = vnToday() } = {}) {
  const live = (records || []).filter((r) => r && r.slug && r.tool && !isNoindexRecord(r, today));
  const families = new Set(live.map(recordFamily)).size || 1;
  const head = pickDiverse(live, { limit: TOOL_EXAMPLES_VISIBLE, perFamily: Math.ceil(TOOL_EXAMPLES_VISIBLE / families), perTool: TOOL_EXAMPLES_VISIBLE, toolOrder, today });
  const shown = new Set(head.map((r) => r.slug));
  return [...head, ...live.filter((r) => !shown.has(r.slug)).sort(natural)];
}

/**
 * A short, varied list of record pages instead of "the last 60 files": at most `perFamily` per family
 * (spread over the family, or the nearest dates for date-bound ones), at most `perTool` per tool, and
 * tools take turns so no single tool fills the list. Noindexed and expired records are never returned.
 * `toolOrder` (tool ids, most wanted first) decides which tool leads; unknown tools follow in input order.
 */
export function pickDiverse(records, { limit = 12, perFamily = 2, perTool = 4, toolOrder = [], today = vnToday() } = {}) {
  const byTool = new Map();
  for (const r of records || []) {
    if (!r || !r.slug || !r.tool || isNoindexRecord(r, today)) continue;
    if (!byTool.has(r.tool)) byTool.set(r.tool, new Map());
    const fams = byTool.get(r.tool);
    const f = recordFamily(r);
    if (!fams.has(f)) fams.set(f, []);
    fams.get(f).push(r);
  }
  const rank = (id) => { const i = toolOrder.indexOf(id); return i < 0 ? toolOrder.length : i; };
  const tools = [...byTool.keys()].sort((a, b) => rank(a) - rank(b));
  const perToolLists = tools.map((id) => {
    const picks = [...byTool.get(id).values()].map((fam) => {
      if (DATE_BOUND_TOOLS.has(id)) {
        // Nearest date first: today's and the coming days are what people look up.
        return [...fam].sort((a, b) => String(recordEndDate(a)).localeCompare(String(recordEndDate(b))) || natural(a, b)).slice(0, perFamily);
      }
      return spread([...fam].sort(natural), perFamily);
    });
    return interleave(picks).slice(0, perTool);
  });
  return interleave(perToolLists).slice(0, limit);
}

/**
 * Up to `limit` siblings of a record for the "Có thể bạn quan tâm" block: nearest neighbours in natural
 * (numeric) order within the same tool, the record's own family first. Skips noindexed/expired pages.
 */
export function nearestSiblings(record, siblings, { limit = 8, today = vnToday() } = {}) {
  const fam = recordFamily(record);
  const pool = (siblings || []).filter((r) => r.slug === record.slug || !isNoindexRecord(r, today));
  const ordered = [
    ...pool.filter((r) => recordFamily(r) === fam).sort(natural),
    ...pool.filter((r) => recordFamily(r) !== fam).sort(natural)
  ];
  const i = ordered.findIndex((r) => r.slug === record.slug);
  if (i < 0) return ordered.slice(0, limit);
  const out = [];
  for (let k = 1; out.length < limit && (i - k >= 0 || i + k < ordered.length); k++) {
    if (i + k < ordered.length) out.push(ordered[i + k]);
    if (i - k >= 0 && out.length < limit) out.push(ordered[i - k]);
  }
  return out;
}
