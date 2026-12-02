// Words people type that are not in a tool's title: full legal names, abbreviations, everyday synonyms.
// Used only by the site search (src/lib/tool-search.js). Keyed by tool id so tools.js entries stay untouched.
// Write them with accents; the search folds accents itself, so "thue tncn" finds "thuế TNCN".
// Only list what the tool really does.

export const SEARCH_ALIASES = {
  address: { vi: 'phường xã mới, địa chỉ mới, sáp nhập tỉnh, sáp nhập xã, đơn vị hành chính, 34 tỉnh thành, đổi địa chỉ, phường cũ, xã cũ, tra cứu địa chỉ', en: 'new ward, new address, province merger, commune' },
  salary: { vi: 'tính lương, lương thực nhận, thuế thu nhập cá nhân, thuế TNCN, giảm trừ gia cảnh, người phụ thuộc, lương tối thiểu vùng, lương cơ sở, bảo hiểm xã hội, BHXH, BHYT, BHTN, net sang gross', en: 'take home pay, net pay, personal income tax, PIT, Vietnam salary, social insurance' },
  pitannual: { vi: 'thuế thu nhập cá nhân, thuế TNCN cả năm, hoàn thuế, thuế thưởng Tết, lương tháng 13, giảm trừ gia cảnh, người phụ thuộc, quyết toán thuế', en: 'tax refund, annual tax return, bonus tax, personal income tax' },
  overtime: { vi: 'tăng ca, làm thêm giờ, lương OT, làm đêm, làm ngày lễ, làm chủ nhật, tiền làm thêm', en: 'OT pay, night shift, holiday work' },
  severance: { vi: 'trợ cấp thất nghiệp, bảo hiểm thất nghiệp, BHTN, nghỉ việc được bao nhiêu tiền, trợ cấp thôi việc, mất việc làm', en: 'unemployment insurance, job loss allowance, severance pay' },
  lumpsum: { vi: 'bảo hiểm xã hội một lần, rút BHXH, rút bảo hiểm xã hội, BHXH 1 lần', en: 'social insurance withdrawal' },
  pension: { vi: 'lương hưu, bảo hiểm xã hội, hưu trí, tỷ lệ hưởng lương hưu', en: 'retirement pension, social insurance pension' },
  retireage: { vi: 'tuổi nghỉ hưu, năm nghỉ hưu, bao giờ nghỉ hưu, sinh năm nghỉ hưu năm nào', en: 'retirement year, when to retire Vietnam' },
  maternity: { vi: 'thai sản, chế độ thai sản, bảo hiểm thai sản, sinh con được bao nhiêu tiền, nghỉ sinh, trợ cấp một lần khi sinh con', en: 'maternity leave pay, paternity leave' },
  hkd: { vi: 'hộ kinh doanh, thuế khoán, thuế bán hàng online, thuế cho thuê nhà, thuế GTGT hộ kinh doanh, thuế TNCN kinh doanh', en: 'household business tax, small business tax Vietnam' },
  vat: { vi: 'thuế giá trị gia tăng, thuế GTGT, VAT 8%, VAT 10%, giá trước thuế, giá sau thuế', en: 'value added tax, sales tax, GST' },
  loan: { vi: 'vay tiền, vay ngân hàng, lãi suất vay, trả góp, vay mua nhà, vay mua xe, dư nợ giảm dần, lịch trả nợ', en: 'loan interest, amortization schedule, monthly payment, EMI' },
  savings: { vi: 'gửi tiết kiệm, lãi suất tiết kiệm, lãi suất ngân hàng, tiền gửi, lãi kép, gửi ngân hàng', en: 'deposit interest, bank interest, compound interest' },
  fire: { vi: 'lãi kép, đầu tư, tự do tài chính, nghỉ hưu sớm, tích lũy, FIRE', en: 'compound interest, financial independence, retire early, investment growth' },
  fx: { vi: 'tỷ giá, đổi tiền, đô la, USD sang VND, euro, yên Nhật, ngoại tệ, quy đổi tiền', en: 'exchange rate, currency converter, dollar to dong' },
  truocba: { vi: 'lệ phí trước bạ, phí trước bạ ô tô, trước bạ xe máy, phí biển số, phí đăng ký xe, mua xe', en: 'car registration tax, motorbike registration fee' },
  mortgage: { vi: 'vay mua nhà Mỹ, trả góp nhà, mortgage', en: 'home loan, house payment, PITI, PMI' },
  lunar: { vi: 'lịch âm, âm lịch, lịch vạn niên, đổi ngày âm dương, đổi lịch âm sang dương, ngày âm hôm nay, hôm nay ngày bao nhiêu âm, can chi, giờ hoàng đạo', en: 'lunar date, Vietnamese calendar, lunar converter' },
  goodday: { vi: 'ngày tốt, ngày đẹp, ngày hoàng đạo, ngày cưới, xem ngày cưới hỏi, ngày khai trương, ngày chuyển nhà, ngày xấu, tử vi ngày', en: 'auspicious days, wedding date, lucky date' },
  numerology: { vi: 'thần số học, số chủ đạo, tử vi theo ngày sinh, năm cá nhân, sinh ngày mệnh gì', en: 'life path number, birth date numerology' },
  tarot: { vi: 'tarot, bói bài, rút bài, bói tình yêu, tử vi tarot', en: 'tarot cards, card reading' },
  holidays: { vi: 'nghỉ lễ, lịch nghỉ Tết, nghỉ Tết âm lịch, nghỉ 30/4, nghỉ 2/9, ngày nghỉ có lương', en: 'public holidays Vietnam, Tet holiday' },
  countdown: { vi: 'đếm ngược, còn bao nhiêu ngày nữa Tết, bao nhiêu ngày nữa đến Tết, đếm ngày', en: 'days until Tet, countdown timer' },
  electric: { vi: 'tiền điện, hóa đơn điện, giá điện, điện sinh hoạt, số điện, kWh, điện bậc thang, tiền điện tháng', en: 'power bill, electricity price, kWh cost' },
  water: { vi: 'tiền nước, hóa đơn nước, giá nước, nước sinh hoạt, khối nước, m3 nước', en: 'water price, water bill Hanoi, Ho Chi Minh City' },
  bmi: { vi: 'chỉ số BMI, chỉ số khối cơ thể, cân nặng chuẩn, béo phì, thừa cân, calo, TDEE, giảm cân', en: 'body mass index, healthy weight, calories, TDEE' },
  pregnancy: { vi: 'ngày dự sinh, tuổi thai, tuần thai, rụng trứng, ngày dễ thụ thai, mang thai', en: 'pregnancy due date, ovulation, fertile window' },
  age: { vi: 'tính tuổi, bao nhiêu tuổi, tuổi âm, sinh nhật', en: 'how old, birthday' },
  datediff: { vi: 'đếm ngày, khoảng cách ngày, cộng ngày, trừ ngày, bao nhiêu ngày, ngày làm việc', en: 'days between dates, add days, business days' },
  percent: { vi: 'phần trăm, tính %, giảm giá, tăng giảm bao nhiêu phần trăm, tỷ lệ', en: 'percent change, discount' },
  convert: { vi: 'đổi đơn vị, quy đổi, inch sang cm, feet, kg sang pound, độ C độ F, mét, km', en: 'cm to inch, kg to lbs, celsius fahrenheit' },
  area: { vi: 'diện tích, chu vi, mét vuông, m2, diện tích đất, hình tròn, hình chữ nhật, tam giác', en: 'square meter, perimeter, land area' },
  tip: { vi: 'tiền tip, tiền boa, chia hóa đơn, chia tiền', en: 'gratuity, split bill' },
  diemtb: { vi: 'điểm trung bình, điểm tổng kết, điểm học kỳ, điểm cả năm, học lực, xếp loại học sinh, điểm cuối kỳ', en: 'grade average Vietnam, semester average' },
  gpa: { vi: 'GPA, điểm hệ 4, thang điểm 4, quy đổi điểm, điểm đại học, điểm tín chỉ, xếp loại tốt nghiệp, bằng giỏi', en: 'grade point average, 4.0 scale' },
  ielts: { vi: 'IELTS, điểm IELTS overall, band IELTS, thi tiếng Anh', en: 'IELTS band score, overall band' },
  documents: { vi: 'CV, sơ yếu lý lịch, hồ sơ xin việc, mẫu CV, hợp đồng lao động, hợp đồng thuê nhà, hợp đồng mua bán, hợp đồng đặt cọc, hợp đồng vay tiền, báo giá', en: 'resume, curriculum vitae, contract template, quote' },
  forms: { vi: 'mẫu đơn, đơn xin nghỉ việc, đơn xin nghỉ phép, đơn xin việc, đơn xin nghỉ học, giấy ủy quyền, đơn thôi việc', en: 'resignation letter, leave request, power of attorney' },
  portfolio: { vi: 'portfolio, hồ sơ năng lực, trang giới thiệu cá nhân, website cá nhân', en: 'personal website, portfolio site' },
  compress: { vi: 'ảnh thẻ, ảnh 3x4, ảnh 4x6, đổi nền ảnh, xóa phông, nền xanh, nền trắng, nén ảnh, giảm dung lượng ảnh, ảnh hộ chiếu, ảnh căn cước', en: 'passport photo, id photo, compress image, resize image, background' },
  qr: { vi: 'mã QR, QR chuyển khoản, VietQR, QR ngân hàng, QR wifi, tạo QR', en: 'qr code, bank transfer qr, wifi qr' },
  moneywords: { vi: 'đọc số thành chữ, số tiền bằng chữ, viết bằng chữ, đọc số tiền', en: 'number to words, amount in words' },
  textcount: { vi: 'đếm từ, đếm ký tự, đếm chữ, bỏ dấu tiếng Việt, chữ hoa chữ thường', en: 'word count, character count, remove accents' }
};

// Static pages worth finding from the search box. `lang` limits a page to one edition.
export const SEARCH_PAGES = [
  { href: '/bieu-mau-nha-nuoc', icon: '🏛️', lang: 'vi', title: 'Biểu mẫu nhà nước', desc: 'Tờ khai, mẫu đơn đang áp dụng.', alias: 'biểu mẫu, tờ khai, mẫu nhà nước, tờ khai cư trú, CT01, đăng ký hộ kinh doanh, đăng ký kết hôn, mẫu trợ cấp thất nghiệp, thủ tục' },
  { href: '/van-ban-moi', icon: '📜', lang: 'vi', title: 'Văn bản pháp luật mới', desc: 'Nghị định, thông tư ảnh hưởng cách tính.', alias: 'văn bản mới, nghị định mới, thông tư mới, luật mới, lương tối thiểu vùng mới' },
  { href: '/ung-ho', icon: '☕', lang: 'vi', title: 'Ủng hộ trang', desc: 'Giúp trang duy trì miễn phí.', alias: 'ủng hộ, donate, tài trợ' },
  { href: '/lien-he', icon: '✉️', lang: 'vi', title: 'Liên hệ, báo lỗi số liệu', desc: 'Góp ý, báo số liệu sai.', alias: 'liên hệ, góp ý, báo lỗi' },
  { href: '/en/support', icon: '☕', lang: 'en', title: 'Support the site', desc: 'Help keep it free.', alias: 'donate, sponsor' },
  { href: '/en/contact', icon: '✉️', lang: 'en', title: 'Contact, report a wrong figure', desc: 'Feedback and corrections.', alias: 'contact, feedback, bug' }
];
