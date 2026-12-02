// Thuế hộ kinh doanh: (1) tra nhóm ngành tính thuế theo tên nghề thường gọi, (2) việc phải làm sau khi biết số thuế.
// Mọi ánh xạ nghề → nhóm ngành lấy từ Phụ lục I Thông tư 69/2025/TT-BTC (nhóm hàng hóa, dịch vụ áp dụng tỷ lệ % tính
// thuế GTGT theo điểm b khoản 2 Điều 12 Luật Thuế GTGT 48/2024/QH15; hiệu lực 01/7/2025; Công báo số 923+924 ngày 18/7/2025).
// Thuế TNCN dùng cùng tên nhóm ngành: khoản 3, khoản 4 Điều 7 Luật Thuế TNCN 109/2025/QH15 và tờ khai 01/CNKD
// (Thông tư 18/2026/TT-BTC, sửa bởi Thông tư 50/2026/TT-BTC) kê GTGT, TNCN trên cùng một dòng nhóm ngành nghề.
// Thông tư 40/2021/TT-BTC (bảng ngành nghề cũ) đã bị thay thế từ 05/3/2026 (khoản 2 Điều 9 Thông tư 18/2026/TT-BTC).
// Nghề nào Phụ lục I không nêu thì KHÔNG đưa vào đây.
import { PIT_CUT_MAX_REVENUE, MONTHLY_FILING_ABOVE } from './hkd.js';

const PL = 'Phụ lục I TT 69/2025/TT-BTC';

// sector: id trong SECTORS (src/lib/hkd.js); null = không tự tính bằng công cụ này.
// kw: từ khóa không dấu để tìm; cite: điểm của Phụ lục I làm căn cứ; note: lưu ý hiện kèm kết quả.
export const BUSINESS_EXAMPLES = [
  {
    id: 'an-uong', sector: 'production', popular: true,
    vi: 'Quán ăn, nhà hàng, quán cà phê, trà sữa, giải khát', en: 'Restaurant, eatery, café, drinks shop',
    short: { vi: 'Quán ăn, cà phê', en: 'Food & drink' },
    kw: 'an uong quan com pho bun lau nuong quan nhau do an thuc an nuoc cafe coffee food drink',
    cite: `${PL} mục 3 điểm đ (dịch vụ ăn uống)`,
    note: {
      vi: 'Phụ lục I chỉ ghi “Dịch vụ ăn uống”, không nêu riêng quán cà phê, giải khát; công cụ xếp vào nhóm này vì là phục vụ đồ uống cho khách. Nếu chỉ bán lại hàng đóng sẵn (nước chai, bánh kẹo) thì đó là bán lẻ hàng hóa.',
      en: 'Annex I only says “food and beverage services”; cafés and drink shops are placed here as beverage serving. Reselling packaged goods is retail.'
    }
  },
  {
    id: 'tap-hoa', sector: 'goods', popular: true,
    vi: 'Tạp hóa, bán lẻ, bán buôn hàng hóa (quần áo, mỹ phẩm, đồ gia dụng…)', en: 'Grocery, retail or wholesale of goods',
    short: { vi: 'Tạp hóa, bán lẻ', en: 'Retail shop' },
    kw: 'tap hoa ban le ban buon cua hang shop sieu thi mini quan ao my pham giay dep do gia dung vat lieu store',
    cite: `${PL} mục 1 điểm a (bán buôn, bán lẻ các loại hàng hóa)`
  },
  {
    id: 'ban-online', sector: 'goods', popular: true,
    vi: 'Bán hàng online (tự bán hàng hóa qua mạng xã hội, sàn thương mại điện tử)', en: 'Selling goods online (social media, marketplaces)',
    short: { vi: 'Bán hàng online', en: 'Online selling' },
    kw: 'ban hang online qua mang san thuong mai dien tu tmdt ecommerce marketplace',
    cite: `${PL} mục 1 điểm a (bán lẻ hàng hóa)`,
    note: {
      vi: 'Sàn có chức năng đặt hàng và thanh toán sẽ khấu trừ, khai thay, nộp thay thuế cho từng giao dịch (khoản 1 Điều 11 NĐ 68/2026/NĐ-CP).',
      en: 'Platforms with ordering and payment functions withhold and pay tax per transaction (Decree 68/2026/ND-CP Art. 11(1)).'
    }
  },
  {
    id: 'cho-thue-nha', sector: 'rent', popular: true,
    vi: 'Cho thuê nhà, căn hộ, mặt bằng, cửa hàng, nhà xưởng, kho bãi', en: 'Leasing a house, flat, shop space, workshop or warehouse',
    short: { vi: 'Cho thuê nhà', en: 'Property rental' },
    kw: 'cho thue nha can ho chung cu mat bang cua hang nha xuong kho bai dat van phong bat dong san rent lease landlord',
    cite: `${PL} mục 2 điểm o (GTGT 5%); TNCN 5% trên phần doanh thu vượt 1 tỷ: khoản 4 Điều 7 Luật 109/2025/QH15`
  },
  {
    id: 'luu-tru', sector: 'service',
    vi: 'Nhà nghỉ, khách sạn, homestay; phòng trọ cho sinh viên, công nhân (dịch vụ lưu trú)', en: 'Guesthouse, hotel, homestay, boarding rooms (accommodation)',
    kw: 'nha nghi khach san homestay nha tro phong tro luu tru hotel hostel airbnb',
    cite: `${PL} mục 2 điểm a (dịch vụ lưu trú)`
  },
  {
    id: 'cat-toc', sector: 'service', popular: true,
    vi: 'Cắt tóc, làm đầu, gội đầu; may đo; giặt là', en: 'Hairdressing, tailoring, laundry',
    short: { vi: 'Cắt tóc, giặt là', en: 'Hair, laundry' },
    kw: 'cat toc lam dau goi dau salon toc barber may do tiem may giat la giat ui hair laundry tailor',
    cite: `${PL} mục 2 điểm i`
  },
  {
    id: 'massage', sector: 'service',
    vi: 'Massage, tắm hơi, karaoke, vũ trường, bi-a, internet, game', en: 'Massage, sauna, karaoke, billiards, internet and game shops',
    kw: 'massage mat xa tam hoi spa karaoke vu truong bida quan net internet game',
    cite: `${PL} mục 2 điểm h`
  },
  {
    id: 'dich-vu-khac', sector: 'service',
    vi: 'Dịch vụ khác đang chịu thuế suất GTGT 10% (không kèm bán hàng hóa)', en: 'Other services taxed at the 10% VAT rate',
    kw: 'dich vu khac spa lam dep nail lam mong cham soc da chup anh studio gym yoga service',
    cite: `${PL} mục 2 điểm m`
  },
  {
    id: 'sua-do-gia-dung', sector: 'service',
    vi: 'Sửa chữa máy vi tính, đồ dùng gia đình', en: 'Repair of computers and household goods',
    kw: 'sua chua may vi tinh may tinh laptop do dung gia dinh dien lanh tivi tu lanh may giat repair',
    cite: `${PL} mục 2 điểm k`
  },
  {
    id: 'sua-xe', sector: 'production',
    vi: 'Sửa chữa, bảo dưỡng ô tô, xe máy, máy móc thiết bị', en: 'Repair and maintenance of cars, motorbikes, machinery',
    kw: 'sua xe sua chua bao duong o to oto xe may mo to gara garage may moc thiet bi repair',
    cite: `${PL} mục 3 điểm e`
  },
  {
    id: 'san-xuat', sector: 'production',
    vi: 'Sản xuất, gia công, chế biến hàng hóa (xưởng may, mộc, cơ khí, làm bánh…)', en: 'Manufacturing, processing of goods',
    kw: 'san xuat gia cong che bien xuong may may mac moc co khi lam banh thuc pham manufacture workshop',
    cite: `${PL} mục 3 điểm a`
  },
  {
    id: 'van-tai', sector: 'production', popular: true,
    vi: 'Vận tải hàng hóa, hành khách (xe tải, taxi, xe khách)', en: 'Transport of goods or passengers',
    short: { vi: 'Vận tải', en: 'Transport' },
    kw: 'van tai van chuyen cho hang cho khach xe tai taxi xe khach xe om transport truck',
    cite: `${PL} mục 3 điểm c`
  },
  {
    id: 'xay-dung-co-vat-tu', sector: 'production',
    vi: 'Xây dựng, lắp đặt có bao thầu nguyên vật liệu', en: 'Construction or installation including materials',
    kw: 'xay dung xay nha lap dat thau bao thau nguyen vat lieu vat tu construction',
    cite: `${PL} mục 3 điểm g`
  },
  {
    id: 'xay-dung-nhan-cong', sector: 'service',
    vi: 'Xây dựng, lắp đặt không bao thầu nguyên vật liệu (chỉ nhận công)', en: 'Construction or installation, labour only',
    kw: 'xay dung xay nha lap dat nhan cong tho xay khong bao thau construction labour',
    cite: `${PL} mục 2 điểm n`
  },
  {
    id: 'tu-van', sector: 'service',
    vi: 'Tư vấn pháp luật, tài chính, kế toán; thiết kế, giám sát xây dựng; dịch vụ văn phòng', en: 'Legal, finance, accounting advice; design; office services',
    kw: 'tu van phap luat tai chinh ke toan kiem toan thiet ke giam sat van phong thu tuc thue consulting accounting',
    cite: `${PL} mục 2 điểm đ, g, l`
  },
  {
    id: 'moi-gioi', sector: 'service',
    vi: 'Môi giới, đấu giá, đại lý hưởng hoa hồng (trừ bảo hiểm, xổ số, đa cấp)', en: 'Brokerage, auction, commission agent (not insurance, lottery, MLM)',
    kw: 'moi gioi dau gia hoa hong dai ly cong tac vien broker commission agent',
    cite: `${PL} mục 2 điểm d`
  },
  {
    id: 'gui-xe', sector: 'service',
    vi: 'Trông giữ xe, bến bãi, bốc xếp hàng hóa, bán vé', en: 'Parking, depots, cargo handling, ticket sales',
    kw: 'trong giu xe gui xe bai xe ben bai boc xep ban ve parking',
    cite: `${PL} mục 2 điểm b`
  },
  {
    id: 'chuyen-phat', sector: 'service',
    vi: 'Bưu chính, chuyển phát thư, bưu kiện', en: 'Postal and parcel delivery',
    kw: 'buu chinh chuyen phat thu buu kien courier postal',
    cite: `${PL} mục 2 điểm c`
  },
  {
    id: 'cho-thue-xe', sector: 'agency',
    vi: 'Cho thuê xe, máy móc, thiết bị không kèm người điều khiển; cho thuê tài sản khác', en: 'Leasing vehicles, machinery or other assets without an operator',
    kw: 'cho thue xe tu lai may moc thiet bi tai san do lease rental car',
    cite: `${PL} mục 2 điểm o (GTGT 5%); TNCN 5%: điểm c khoản 3 Điều 7 Luật 109/2025/QH15`
  },
  {
    id: 'noi-dung-so', sector: 'digital',
    vi: 'Nội dung số: quảng cáo số, trò chơi điện tử, phim, ảnh, nhạc số', en: 'Digital content: online ads, games, films, photos, music',
    kw: 'noi dung so quang cao so youtube tiktok kenh video sang tao noi dung tro choi dien tu game phim anh nhac digital content creator',
    cite: `TNCN 5%: điểm đ khoản 3 Điều 7 Luật 109/2025/QH15; GTGT: ${PL} mục 2 điểm e, m`
  },
  {
    id: 'dai-ly-bao-hiem', sector: null,
    vi: 'Đại lý bảo hiểm, xổ số, bán hàng đa cấp', en: 'Insurance, lottery or multi-level sales agent',
    kw: 'dai ly bao hiem xo so ve so ban hang da cap insurance lottery mlm',
    cite: 'Khoản 7 Điều 8 NĐ 68/2026/NĐ-CP; điểm c khoản 3 Điều 7 Luật 109/2025/QH15',
    note: {
      vi: 'Doanh nghiệp xổ số, bảo hiểm, bán hàng đa cấp khai thay, nộp thay thuế khi trả hoa hồng cho đại lý bán đúng giá (thuế suất TNCN 5%), nên bạn không tự tính bằng công cụ này.',
      en: 'The lottery, insurance or MLM company files and pays the tax for you when paying commission (5% PIT), so this calculator does not apply.'
    }
  }
];

// Bỏ dấu tiếng Việt, viết thường – dùng cho tìm kiếm.
export const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// ---- Chỉ mục tìm kiếm ----
// Phần trong ngoặc nêu thứ KHÔNG thuộc mục ("(trừ bảo hiểm, xổ số, đa cấp)", "(không kèm bán hàng hóa)") bị bỏ khỏi
// chuỗi tìm kiếm, nếu không gõ "bảo hiểm" lại ra môi giới.
const NEGATED = /\((?:trừ|không|not|except)[^)]*\)/gi;
const toWords = (s) => fold(s).split(' ').filter(Boolean);
// Từ có dấu, viết thường – để phân biệt "mộc" (xưởng mộc) với "móc" (máy móc) khi người dùng gõ có dấu.
const accentWords = (s) => String(s ?? '').toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const INDEX = BUSINESS_EXAMPLES.map((b, order) => {
  const vi = b.vi.replace(NEGATED, ' ');
  const en = b.en.replace(NEGATED, ' ');
  return {
    b, order,
    viWords: toWords(vi), kwWords: toWords(b.kw), enWords: toWords(en),
    viText: ` ${fold(vi)} `, kwText: ` ${b.kw} `, enText: ` ${fold(en)} `,
    // Từng cụm của tên hiển thị ("xưởng may", "mộc", "cơ khí"…): gõ đúng một cụm thì xếp trước.
    viSegments: vi.split(/[,;:()–…]+/).map(fold).filter(Boolean),
    viAccent: accentWords(vi)
  };
});

// Một từ gõ vào khớp một từ trong chỉ mục khi trùng nguyên từ; chỉ khớp phần đầu từ khi đã gõ từ 4 ký tự
// ("spa" không khớp "space", "nha" không khớp "nhac", "su" không khớp "sua").
const PREFIX_MIN = 4;
const wordHit = (w, words) => words.some((h) => h === w || (w.length >= PREFIX_MIN && h.startsWith(w)));
const phraseHit = (q, lastLen, text) => text.includes(` ${q} `) || (lastLen >= PREFIX_MIN && text.includes(` ${q}`));
// So sánh có dấu nhưng không phụ thuộc vị trí đặt dấu thanh ("hóa" = "hoá", "thủy" = "thuỷ"): giữ nguyên chữ cái
// và dấu mũ/móc/trăng (ô, ơ, ă…), tách dấu thanh của cả từ ra riêng. "mộc" → "môc|̣", "móc" → "moc|́".
const TONES = /[̣̀́̃̉]/g;
const toneKey = (word) => {
  let tone = '';
  const base = String(word).normalize('NFD').replace(TONES, (m) => { tone = m; return ''; }).normalize('NFC');
  return `${base}|${tone}`;
};
/**
 * Một từ người dùng gõ (t, có thể có dấu) có khớp mục x không. Gõ không dấu: so không dấu như cũ. Gõ có dấu mà
 * tên mục có từ trùng chữ nhưng khác dấu ("mộc" gặp "máy móc") thì coi là không khớp, kể cả khi từ khóa không dấu
 * của mục có chữ đó.
 */
function tokenHit(t, x, pool) {
  const w = fold(t);
  if (!w) return true;
  if (w.includes(' ')) return w.split(' ').every((p) => wordHit(p, pool));
  if (!wordHit(w, pool)) return false;
  if (w === t) return true;
  const twins = x.viAccent.filter((h) => fold(h) === w);
  return !twins.length || twins.some((h) => toneKey(h) === toneKey(t));
}

/**
 * Tìm nghề theo từ khóa có dấu hoặc không dấu; để trống → các nghề phổ biến. Mọi từ gõ vào đều phải khớp.
 * Truy vấn tiếng Việt (lang 'vi', mặc định) chỉ tìm trong tên tiếng Việt + từ khóa; tên tiếng Anh chỉ được tìm khi
 * lang === 'en' (trang tiếng Anh). Thứ tự: khớp đúng chữ có dấu trong tên → gõ đúng một cụm của tên → khớp nguyên
 * cụm → mục không tự tính (sector null, cần cảnh báo) → thứ tự trong danh mục.
 */
export function findBusiness(query, limit = 6, lang = 'vi') {
  const q = fold(query);
  if (!q) return BUSINESS_EXAMPLES.filter((b) => b.popular).slice(0, limit);
  const words = q.split(' ').slice(0, 8);
  const lastLen = words[words.length - 1].length;
  const en = lang === 'en';
  const raw = accentWords(query).slice(0, 8);
  const accented = raw.some((t) => fold(t) !== t);
  return INDEX
    .map((x) => {
      const pool = en ? [...x.viWords, ...x.kwWords, ...x.enWords] : [...x.viWords, ...x.kwWords];
      if (!words.every((w) => wordHit(w, pool)) || !raw.every((t) => tokenHit(t, x, pool))) return null;
      const inName = phraseHit(q, lastLen, x.viText) || (en && phraseHit(q, lastLen, x.enText));
      const exact = (t) => x.viAccent.some((h) => toneKey(h) === toneKey(t) || (fold(t).length >= PREFIX_MIN && fold(h).startsWith(fold(t))));
      const score = (accented && raw.every(exact) ? 8 : 0)
        + (x.viSegments.includes(q) ? 4 : 0)
        + (inName || phraseHit(q, lastLen, x.kwText) ? 2 : 0)
        + (inName ? 1 : 0);
      return { x, score };
    })
    .filter(Boolean)
    .sort((a, z) => z.score - a.score || (a.x.b.sector === null ? 0 : 1) - (z.x.b.sector === null ? 0 : 1) || a.x.order - z.x.order)
    .slice(0, limit)
    .map((r) => r.x.b);
}

export const getBusiness = (id) => BUSINESS_EXAMPLES.find((b) => b.id === id) || null;

// ---- Việc cần làm ----
// Căn cứ (đã đọc bản ký số): NĐ 68/2026/NĐ-CP ngày 05/3/2026 (hiệu lực 05/3/2026) Điều 4, 8, 10; các mức "500 triệu"
// trong NĐ 68 được đổi thành "01 tỷ" và khoản 5 Điều 8 (hóa đơn điện tử) được thay bởi Điều 1 NĐ 141/2026/NĐ-CP
// (hiệu lực 01/01/2026, Điều 3); TT 18/2026/TT-BTC Điều 4 (mẫu tờ khai; sửa bởi TT 50/2026/TT-BTC ngày 13/5/2026);
// NĐ 398/2026/NĐ-CP Điều 2 khoản 4 (hiệu lực 29/10/2026); NĐ 174/2025/NĐ-CP Điều 1 khoản 3, 6 (đến hết 31/12/2026).
// form: id trong src/data/official-forms.json (trang /bieu-mau-nha-nuoc).
const D68 = 'NĐ 68/2026/NĐ-CP (sửa bởi NĐ 141/2026/NĐ-CP)';

/** @param r kết quả hkdTax() @returns {{id:string, vi:string, en:string, cite:string, form?:string}[]} */
export function hkdDuties(r) {
  if (!r || !(r.revenue > 0)) return [];
  const out = [];
  const add = (id, vi, en, cite, form) => out.push({ id, vi, en, cite, ...(form ? { form } : {}) });
  const rent = !!r.sector?.rent;
  const year = r.year;

  if (rent) {
    add('rent-file',
      r.exempt
        ? `Mẫu 01/BĐS (thông báo doanh thu/tờ khai thuế cho thuê bất động sản) là mẫu để báo doanh thu với cơ quan thuế nơi có bất động sản; khai một lần theo năm thì hạn chậm nhất là 31/01/${year + 1}. Hỏi cơ quan thuế nếu chưa rõ trường hợp của bạn.`
        : `Tự khai thuế bằng Mẫu 01/BĐS với cơ quan thuế nơi có bất động sản: chọn khai 2 lần trong năm (hạn 31/7/${year} và 31/01/${year + 1}) hoặc 1 lần theo năm (hạn 31/01/${year + 1}). Hạn nộp thuế trùng hạn nộp hồ sơ.`,
      r.exempt
        ? `Form 01/BĐS (revenue notice / rental tax return) is the form for reporting rental revenue to the tax office where the property is; if filing once a year, by 31/01/${year + 1}. Ask the tax office if unsure about your case.`
        : `File Form 01/BĐS with the tax office where the property is: twice a year (by 31/7/${year} and 31/01/${year + 1}) or once (by 31/01/${year + 1}). Tax is due on the filing deadline.`,
      `${r.exempt ? 'Khoản 1, điểm d khoản 3' : 'Điểm d, e khoản 3'} và điểm d khoản 4 Điều 8 ${D68}; khoản 4 Điều 4 TT 18/2026/TT-BTC (mẫu thay bởi TT 50/2026/TT-BTC)`, 'to-khai-cho-thue-bds');
    add('rent-org',
      'Bên thuê là tổ chức và hợp đồng có thỏa thuận thì tổ chức khai thay, nộp thay thuế; cho cá nhân thuê thì bạn phải tự khai.',
      'If the tenant is an organisation and the contract says so, it files and pays for you; when leasing to an individual you file yourself.',
      `Điểm đ khoản 3 Điều 8 ${D68}`);
    add('rent-many',
      'Có nhiều bất động sản cho thuê: mức trừ 1 tỷ đồng chỉ được tính một lần trong năm cho tất cả hợp đồng (bạn chọn hợp đồng để trừ).',
      'With several rental properties the 1 bn deduction applies once a year across all contracts (you choose which).',
      `Điểm a khoản 4 Điều 4 ${D68}`);
  } else if (r.exempt) {
    add('notify',
      `Không phải nộp GTGT, TNCN nhưng vẫn phải thông báo doanh thu thực tế cả năm với cơ quan thuế, chậm nhất 31/01/${year + 1} (Mẫu 01/TKN-CNKD).`,
      `No VAT or PIT, but you must still report actual annual revenue to the tax office by 31/01/${year + 1} (Form 01/TKN-CNKD).`,
      `Điểm a khoản 1 Điều 8 ${D68}; điểm a khoản 1 Điều 4 TT 18/2026/TT-BTC`, 'thong-bao-doanh-thu-hkd');
    // Khoản 1 Điều 9 NĐ 68/2026/NĐ-CP (đã đọc bản ký số, trang 11; hiệu lực 05/3/2026; mức "500 triệu đồng" của điều này
    // được đổi thành "01 tỷ đồng" bởi Điều 1 NĐ 141/2026/NĐ-CP, hiệu lực 01/01/2026): hộ bắt đầu kinh doanh trong 06 tháng
    // đầu năm, doanh thu thực tế không quá ngưỡng → thông báo doanh thu từ khi bắt đầu đến hết 30/6 chậm nhất 31/7 và
    // doanh thu 06 tháng cuối năm chậm nhất 31/01 năm sau; bắt đầu trong 06 tháng cuối năm → chậm nhất 31/01 năm sau.
    // Khoản 3 Điều 9: từ năm tiếp theo thông báo theo Điều 8.
    // https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-68-2026-nd-cp-quy-dinh-ve-chinh-sach-thue-quan-ly-thue-voi-ho-kinh-doanh-119260306102906789.htm
    add('notify-new',
      `Hộ mới ra kinh doanh trong năm ${year}: nếu bắt đầu trong 6 tháng đầu năm thì thông báo doanh thu thực tế từ khi bắt đầu đến hết 30/6 chậm nhất 31/7/${year}, rồi thông báo doanh thu 6 tháng cuối năm chậm nhất 31/01/${year + 1}; nếu bắt đầu trong 6 tháng cuối năm thì thông báo một lần, chậm nhất 31/01/${year + 1}. Từ năm sau thông báo một lần mỗi năm như trên.`,
      `New business in ${year}: if you start in the first half of the year, report actual revenue from your start date to 30/6 by 31/7/${year}, then second-half revenue by 31/01/${year + 1}; if you start in the second half, report once by 31/01/${year + 1}. From the following year, report once a year as above.`,
      `Khoản 1, khoản 3 Điều 9 ${D68}`, 'thong-bao-doanh-thu-hkd');
    add('cross',
      'Nếu trong năm doanh thu thực tế vượt 1 tỷ đồng: khai thuế, nộp thuế kể từ quý phát sinh doanh thu trên 1 tỷ.',
      'If actual revenue passes 1 bn during the year, start filing and paying from the quarter in which it does.',
      `Điểm a khoản 1 Điều 8 ${D68}`, 'to-khai-thue-hkd');
    add('einvoice-optional',
      'Không bắt buộc dùng hóa đơn điện tử; có nhu cầu thì đăng ký hóa đơn điện tử có mã của cơ quan thuế hoặc hóa đơn khởi tạo từ máy tính tiền.',
      'E-invoices are optional; you may register for tax-authority-coded e-invoices or cash-register e-invoices.',
      `Điểm b khoản 5 Điều 8 ${D68}`);
  } else {
    add('einvoice',
      'Phải dùng hóa đơn điện tử có mã của cơ quan thuế hoặc hóa đơn điện tử khởi tạo từ máy tính tiền có kết nối dữ liệu với cơ quan thuế. Năm trước chưa trên 1 tỷ đồng: đăng ký trong 30 ngày kể từ ngày cuối của kỳ tính thuế có doanh thu lũy kế trên 1 tỷ.',
      'You must use tax-authority-coded e-invoices or e-invoices generated from a cash register connected to the tax authority. If last year was not above 1 bn, register within 30 days after the end of the tax period in which cumulative revenue passes 1 bn.',
      `Điểm a, c khoản 5 Điều 8 ${D68}`);
    const monthly = r.revenue > MONTHLY_FILING_ABOVE;
    add('file',
      monthly
        ? 'Doanh thu năm trên 50 tỷ: khai và nộp thuế GTGT theo tháng bằng Tờ khai 01/CNKD, nộp điện tử; hạn nộp hồ sơ và nộp tiền là ngày 20 của tháng sau.'
        : `Khai và nộp thuế GTGT theo quý bằng Tờ khai 01/CNKD, nộp điện tử. Hạn nộp hồ sơ và nộp tiền: ngày cuối cùng của tháng đầu quý sau (30/4, 31/7, 31/10/${year} và 31/01/${year + 1}).`,
      monthly
        ? 'Revenue above 50 bn: file and pay VAT monthly on Form 01/CNKD, electronically, by the 20th of the following month.'
        : `File and pay VAT quarterly on Form 01/CNKD, electronically, by the last day of the first month of the next quarter (30/4, 31/7, 31/10/${year} and 31/01/${year + 1}).`,
      `Khoản 1 Điều 10; điểm a, b, e khoản 3 và điểm a khoản 4 Điều 8 ${D68}; điểm b, c khoản 1 Điều 4 TT 18/2026/TT-BTC`, 'to-khai-thue-hkd');
    const income = r.mode === 'income' || (r.mode === 'choice' && r.lower === 'income');
    if (income) {
      add('pit-income',
        `${r.mode === 'choice' ? 'Nếu chọn tính TNCN theo thu nhập: ' : 'TNCN theo thu nhập: '}tạm nộp theo ${monthly ? 'tháng' : 'quý'} trên cùng hồ sơ khai GTGT, rồi khai quyết toán năm (Mẫu 02/CNKD-TNCN-QTT) chậm nhất 31/3/${year + 1}. Phương pháp này áp dụng ổn định 02 năm liên tục.`,
        `${r.mode === 'choice' ? 'If you choose the income method: ' : 'Income method: '}pay provisionally each ${monthly ? 'month' : 'quarter'} with the VAT return, then file the annual settlement (Form 02/CNKD-TNCN-QTT) by 31/3/${year + 1}. The method is kept for 2 consecutive years.`,
        `Điểm b khoản 2 Điều 10; điểm c khoản 3 Điều 8; điểm d khoản 5 Điều 4 ${D68}; điểm c khoản 1 Điều 4 TT 18/2026/TT-BTC`, 'quyet-toan-tncn-hkd');
    } else {
      add('pit-rate',
        'TNCN theo tỷ lệ trên doanh thu: khai, nộp theo quý cùng hạn với thuế GTGT, trên cùng Tờ khai 01/CNKD.',
        'PIT at a rate on revenue: file and pay quarterly on the same Form 01/CNKD and deadline as VAT.',
        `Điểm a khoản 2 Điều 10 ${D68}`);
    }
  }

  if (!r.exempt && r.pitCut > 0) {
    add('pit-cut',
      `Để được giảm 30% thuế TNCN năm ${year}: kê khai Mẫu số 01 (NĐ 398/2026/NĐ-CP) và nộp cùng hồ sơ khai thuế ${rent ? '6 tháng hoặc năm' : 'quý hoặc năm'}. Kỳ đã khai mà chưa kê khai số được giảm: khai bổ sung hồ sơ đã khai hoặc xác định số giảm khi quyết toán năm; nộp thừa theo tỷ lệ trên doanh thu thì cuối năm được bù trừ, hoàn trả.`,
      `To get the 30% PIT cut for ${year}: fill in Form 01 (Decree 398/2026/ND-CP) and submit it with your ${rent ? 'half-year or annual' : 'quarterly or annual'} return. For periods already filed without it, amend the return or claim at the annual settlement; overpaid tax is offset or refunded at year end.`,
      'Điểm a, d khoản 4 Điều 2 NĐ 398/2026/NĐ-CP (hiệu lực 29/10/2026)', 'giam-thue-tncn-mau-01');
    if (r.revenue > PIT_CUT_MAX_REVENUE * 0.8) add('pit-cut-limit',
      'Doanh thu đã gần 10 tỷ đồng: nếu cả năm vượt 10 tỷ thì không được giảm, phải nộp bổ sung số đã giảm và khai điều chỉnh theo Mẫu số 03.',
      'Revenue is close to 10 bn: if the year ends above 10 bn the cut is lost and must be repaid (Form 03).',
      'Điểm c khoản 4 Điều 2 NĐ 398/2026/NĐ-CP', 'giam-thue-tncn-mau-03');
  }
  if (!r.exempt && r.cutLost) {
    add('pit-cut-lost',
      'Doanh thu năm vượt 10 tỷ đồng: không được giảm 30% TNCN. Nếu đã tạm giảm ở các kỳ trước thì nộp bổ sung và khai điều chỉnh theo Mẫu số 03, nộp cùng hồ sơ khai thuế của kỳ có doanh thu lũy kế trên 10 tỷ (không tính tiền chậm nộp đến hạn nộp hồ sơ của kỳ đó).',
      'Revenue above 10 bn: no 30% PIT cut. Repay any cut already taken with Form 03, submitted with the return for the period in which cumulative revenue passes 10 bn (no late-payment interest up to that deadline).',
      'Điểm c khoản 4 Điều 2 NĐ 398/2026/NĐ-CP (hiệu lực 29/10/2026)', 'giam-thue-tncn-mau-03');
  }
  if (!r.exempt && r.vatCutRate > 0) {
    add('vat-cut',
      'Giảm 20% tỷ lệ GTGT (đến hết 31/12/2026): trên hóa đơn bán hàng, cột “Thành tiền” ghi đủ tiền trước giảm, dòng “Cộng tiền hàng hóa, dịch vụ” ghi số đã giảm kèm ghi chú theo NQ 204/2025/QH15; kê khai Mẫu số 01 Phụ lục III NĐ 174/2025/NĐ-CP cùng tờ khai thuế GTGT.',
      'For the 20% VAT-rate cut (until 31/12/2026): show the pre-cut amount in the line total, the reduced total and the note required by Resolution 204/2025/QH15 on the invoice, and attach Form 01, Annex III of Decree 174/2025/ND-CP to the VAT return.',
      'Điểm b khoản 3 và khoản 6 Điều 1 NĐ 174/2025/NĐ-CP (hiệu lực 01/7/2025 – 31/12/2026)', 'giam-thue-gtgt-mau-01');
  }
  if (!rent) {
    add('bank',
      'Thông báo với cơ quan thuế các số tài khoản, ví điện tử dùng cho kinh doanh (Mẫu 01/BK-STK); hộ mới ra kinh doanh gửi kèm thông báo doanh thu hoặc tờ khai thuế đầu tiên của năm.',
      'Notify the tax office of the bank accounts and e-wallets used for the business (Form 01/BK-STK); new businesses send it with their first revenue notice or tax return of the year.',
      'Điểm d khoản 1 Điều 4 TT 18/2026/TT-BTC', 'thong-bao-tai-khoan-hkd');
  }
  return out;
}
