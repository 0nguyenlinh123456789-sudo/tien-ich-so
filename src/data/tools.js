// Central registry for sections & tools (drives routing, nav, sitemap).
import { relatedIds, RELATED_PAGES } from './related-tools.js';

export const SECTIONS = {
  life: {
    id: 'life',
    slug: { vi: 'doi-song', en: 'life' },
    name: { vi: 'Đời sống', en: 'Everyday' },
    desc: { vi: 'Lịch âm, tiền điện, địa chỉ mới.', en: 'BMI, dates, GPA, IELTS, units & countdown.' },
    seo: { vi: 'Công cụ đời sống – lịch âm, tiền điện, BMI, tính ngày', en: 'Everyday Calculators – BMI, Age, Date, GPA & Unit Converter' },
    meta: { vi: 'Bộ công cụ đời sống miễn phí: lịch âm, tiền điện 5 bậc, tiền nước, BMI, ngày dự sinh, tính tuổi, đếm ngày, lịch nghỉ lễ, đổi đơn vị, địa chỉ 34 tỉnh mới.', en: 'Free everyday calculators for global users: BMI and daily calories, due date, exact age, business days, GPA 4.0, IELTS band, tip splitter and unit converter.' },
    icon: '🌿',
    context: 'tools'
  },
  finance: {
    id: 'finance',
    slug: { vi: 'tai-chinh', en: 'finance' },
    name: { vi: 'Tài chính', en: 'Finance' },
    desc: {
      vi: 'Lương, vay, tiết kiệm, nghỉ hưu.',
      en: 'Salary, loans, savings, retirement.'
    },
    seo: { vi: 'Công cụ tài chính – tính lương, thuế TNCN, BHXH, lãi vay', en: 'Finance & Wealth Calculators – Mortgage, FIRE, Loans & Savings' },
    meta: { vi: 'Tính lương Gross–Net, quyết toán thuế TNCN, BHXH 1 lần, lương hưu, thai sản, trợ cấp thôi việc, lãi vay, tiết kiệm, VAT, thuế hộ kinh doanh mới nhất.', en: 'Global finance & wealth calculators: US mortgage (PITI & PMI), compound interest & FIRE retirement, loan amortization, savings interest, FX & Vietnam expat tax.' },
    icon: '💰',
    context: 'finance'
  },
  destiny: {
    id: 'destiny',
    slug: { vi: 'van-menh', en: 'destiny' },
    name: { vi: 'Tarot & Vận mệnh', en: 'Tarot & Destiny' },
    desc: {
      vi: 'Thần số học, Tarot, ngày tốt.',
      en: 'Numerology, tarot, lucky days.'
    },
    seo: { vi: 'Thần số học, Tarot, xem ngày tốt – tra cứu miễn phí', en: 'Numerology, Tarot & Lucky Day Tools – Free Readings' },
    meta: { vi: 'Tra con số chủ đạo theo thần số học Pitago, rút bài Tarot về tình yêu, sự nghiệp, chọn ngày hoàng đạo cưới hỏi, khai trương. Chỉ để tham khảo.', en: 'Find your Pythagorean life path number, draw tarot cards on love and career, and pick auspicious days for weddings or openings. For fun only.' },
    icon: '🔮',
    context: 'destiny'
  },
  tools: {
    id: 'tools',
    slug: { vi: 'cong-cu', en: 'tools' },
    name: { vi: 'Hồ sơ & Văn phòng', en: 'Career & Office' },
    desc: {
      vi: 'CV, portfolio, hợp đồng, nén ảnh.',
      en: 'CV, portfolio, contracts, images.'
    },
    seo: { vi: 'Công cụ văn phòng – tạo CV, mẫu đơn, hợp đồng, nén ảnh', en: 'Office Tools – CV Builder, Letters, Image Compressor' },
    meta: { vi: 'Tạo CV 108 mẫu, portfolio 120 mẫu, điền mẫu đơn nghỉ việc, nghỉ phép, hợp đồng mẫu, đọc số tiền bằng chữ, đổi nền ảnh thẻ, nén ảnh theo KB. Miễn phí, chạy trên máy.', en: 'Free office tools: 108-style CV builder, portfolio site with 120 styles, letter and contract templates, amount in words and ID photo editing with KB compression.' },
    icon: '🧰',
    context: 'tools'
  }
};

export const TOOLS = [
  {
    id: 'lunar', section: 'life', icon: '🌙',
    slug: { vi: 'lich-am-hom-nay', en: 'vietnamese-lunar-calendar' },
    title: { vi: 'Lịch âm hôm nay', en: 'Lunar Calendar Today' },
    seo: { vi: 'Lịch âm hôm nay – Âm lịch, lịch vạn niên 2026, 2027', en: 'Vietnamese Lunar Calendar Today – Solar/Lunar Converter' },
    desc: { vi: 'Âm dương, can chi, giờ tốt.', en: 'Lunar date, Can Chi, lucky hours.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Đổi ngày dương sang âm và ngược lại theo múi giờ Việt Nam (GMT+7): xem năm, tháng, ngày can chi, giờ hoàng đạo và các ngày rằm, mùng 1 trong tháng.', en: 'Convert solar to lunar dates on Vietnam time (GMT+7), with the Can Chi year, month and day, lucky hours, and full-moon and new-moon days each month.' },
    faq: [
      { q: { vi: 'Lịch âm Việt Nam khác lịch Trung Quốc không?', en: 'Is the Vietnamese lunar calendar the same as the Chinese one?' }, a: { vi: 'Gần giống nhưng tính theo múi giờ GMT+7 (Trung Quốc dùng GMT+8), nên đôi khi ngày đầu tháng, thậm chí Tết, lệch nhau một ngày.', en: 'Almost, but Vietnam computes it for GMT+7 (China uses GMT+8), so a month start, even Tết, can differ by one day.' } },
      { q: { vi: 'Năm nhuận âm lịch là gì?', en: 'What is a lunar leap year?' }, a: { vi: 'Năm có 13 tháng: thêm một tháng nhuận để lịch âm không lệch mùa. Khoảng 19 năm có 7 năm nhuận.', en: 'A 13-month year with an extra leap month to keep the calendar aligned with seasons, about 7 in every 19 years.' } },
      { q: { vi: 'Giờ hoàng đạo là gì?', en: 'What are lucky hours?' }, a: { vi: 'Theo quan niệm dân gian, mỗi ngày có 6 trong 12 canh giờ được xem là tốt để bắt đầu việc quan trọng. Đây là tham khảo văn hóa, không phải căn cứ khoa học.', en: 'By folk tradition, 6 of the 12 two-hour periods each day are considered auspicious. Cultural reference only.' } },
      { q: { vi: 'Xem chi tiết một ngày bất kỳ thế nào?', en: 'How do I see the details of any day?' }, a: { vi: 'Chạm vào ngày đó trên lịch tháng, hoặc nhập ngày vào ô đổi ngày. Thẻ kết quả ghi ngày âm, can chi ngày, tháng, năm, tiết khí, ngày hoàng đạo hay hắc đạo, ngày kỵ nếu có, xếp loại, tuổi xung và giờ hoàng đạo. Ngày không có thật như 31/2 sẽ được báo lỗi thay vì tự đổi sang ngày khác.', en: 'Tap the day on the month calendar, or type it into the converter. The result card shows the lunar date, the Can Chi of the day, month and year, the solar term, whether the day is auspicious, any taboo day, its rating, the clashing zodiac age and the lucky hours. Impossible dates such as 31 February are rejected.' } },
      { q: { vi: 'Tiết khí là gì và được tính thế nào?', en: 'What is a solar term and how is it calculated?' }, a: { vi: 'Một năm có 24 tiết khí (Lập xuân, Xuân phân, Hạ chí, Đông chí…), mỗi tiết ứng với 15 độ trên đường đi biểu kiến của Mặt Trời. Công cụ tính vị trí Mặt Trời theo giờ Việt Nam để biết mỗi ngày thuộc tiết nào. Khi thời điểm chuyển tiết rơi sát nửa đêm, ngày bắt đầu tiết có thể lệch một ngày so với lịch in.', en: 'A year has 24 solar terms (Start of Spring, Spring Equinox, Summer Solstice, Winter Solstice…), each spanning 15 degrees of the Sun’s apparent path. The tool computes the Sun’s position on Vietnam time to find each day’s term. When a term begins very close to midnight, its first day may differ by one day from a printed calendar.' } },
      { q: { vi: 'Ngày được xếp Tốt, Bình thường, Xấu và tuổi xung dựa vào đâu?', en: 'What are the rating and the clashing age based on?' }, a: { vi: 'Tốt là ngày hoàng đạo và không phạm ngày kỵ; Bình thường là ngày hoàng đạo nhưng phạm Tam Nương hoặc Nguyệt Kỵ; Xấu là ngày hắc đạo, hoặc phạm Dương Công Kỵ, Thọ Tử, Sát Chủ. Tuổi xung là con giáp đối diện với chi của ngày (lục xung), ví dụ ngày Tý xung tuổi Ngọ. Đây là quan niệm dân gian theo sách lịch cổ, chỉ để tham khảo.', en: 'Good is an auspicious (Hoàng Đạo) day with no taboo; Neutral is an auspicious day that falls on Tam Nương or Nguyệt Kỵ; Bad is an inauspicious day, or one on Dương Công Kỵ, Thọ Tử or Sát Chủ. The clashing age is the zodiac animal opposite the day’s branch, for example a Rat day clashes with the Horse. This is folk tradition from old almanacs, for reference only.' } }
    ]
  },
  {
    id: 'bmi', section: 'life', icon: '⚖️',
    slug: { vi: 'tinh-bmi', en: 'bmi-tdee-calculator' },
    title: { vi: 'BMI & calo mỗi ngày', en: 'BMI & Daily Calories' },
    seo: { vi: 'Tính BMI chuẩn người châu Á & TDEE – cần ăn bao nhiêu calo', en: 'BMI & TDEE Calculator – How Many Calories Do I Need' },
    desc: { vi: 'Cân nặng chuẩn, calo cần ăn.', en: 'Healthy weight, calorie needs.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Nhập chiều cao, cân nặng để biết BMI theo ngưỡng châu Á của WHO (thừa cân từ 23), cân nặng lý tưởng và lượng calo cần mỗi ngày theo Mifflin–St Jeor.', en: 'Get your BMI on WHO Asian cut-offs (overweight from 23), a healthy weight range and daily calorie needs from the Mifflin–St Jeor formula and activity.' },
    faq: [
      { q: { vi: 'Vì sao người châu Á dùng ngưỡng BMI khác?', en: 'Why do Asians use different BMI cut-offs?' }, a: { vi: 'Ở cùng chỉ số BMI, người châu Á thường có tỷ lệ mỡ cao hơn. Năm 2000, Văn phòng WHO khu vực Tây Thái Bình Dương (WPRO) đề xuất: thừa cân từ 23, béo phì từ 25 (thay vì 25 và 30).', en: 'At the same BMI, Asians tend to carry more body fat. In 2000 the WHO Western Pacific office proposed overweight from 23 and obesity from 25 (instead of 25 and 30).' } },
      { q: { vi: 'TDEE là gì?', en: 'What is TDEE?' }, a: { vi: 'Tổng năng lượng cơ thể đốt mỗi ngày = BMR (năng lượng nghỉ, công thức Mifflin–St Jeor) × hệ số vận động. Ăn thấp hơn TDEE khoảng 500 kcal là mức giảm cân phổ biến, nhưng không nên ăn dưới 1.200 kcal (nữ) hoặc 1.500 kcal (nam) mỗi ngày nếu không có bác sĩ theo dõi.', en: 'Total daily energy expenditure = BMR (Mifflin–St Jeor) × activity factor. Eating about 500 kcal below TDEE is a common deficit, but not below 1,200 kcal (women) or 1,500 (men) a day without medical supervision.' } },
      { q: { vi: 'BMI có chính xác cho người tập gym?', en: 'Is BMI accurate for athletes?' }, a: { vi: 'Không hoàn toàn. BMI không phân biệt cơ và mỡ, nên người nhiều cơ có thể bị xếp thừa cân. Hãy đo thêm vòng eo.', en: 'Not fully: BMI cannot tell muscle from fat. Measure your waist too.' } },
      // src/lib/bmi.js ADULT_MIN_AGE: ngưỡng người lớn dùng từ 19 tuổi; trẻ 5–19 tuổi dùng BMI theo tuổi (Viện Dinh dưỡng, WHO 2007).
      { q: { vi: 'Trẻ em có dùng công cụ BMI này được không?', en: 'Can I use this for a child?' }, a: { vi: 'Không dùng để xếp loại. Ngưỡng 18,5 – 23 – 25 là của người từ 19 tuổi; trẻ 5–19 tuổi được đánh giá bằng BMI theo tuổi và giới (chuẩn WHO 2007), tra bảng trên trang Viện Dinh dưỡng hoặc hỏi bác sĩ nhi. Khi nhập tuổi dưới 19, công cụ chỉ hiện chỉ số BMI, không xếp loại và không gợi ý calo.', en: 'Not for classification. The 18.5 – 23 – 25 cut-offs are for ages 19 and over; ages 5–19 are assessed with BMI-for-age by sex (WHO 2007 reference). Under 19, the tool shows the BMI number only, with no category or calorie target.' } }
    ]
  },
  {
    id: 'percent', section: 'life', icon: '➗',
    slug: { vi: 'tinh-phan-tram', en: 'percentage-calculator' },
    title: { vi: 'Tính phần trăm', en: 'Percentage Calculator' },
    seo: { vi: 'Tính phần trăm online – % của số, tăng giảm, giảm giá', en: 'Percentage Calculator – percent of, change, discount' },
    desc: { vi: 'Tăng giảm, giảm giá, tỷ lệ.', en: 'Change, discount, ratio.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tính x% của một số, A bằng bao nhiêu % của B, phần trăm tăng giảm, giá sau giảm, giá gốc trước khi giảm, số trước thuế. Có công thức, ví dụ từng phép tính.', en: 'Work out x% of a number, what percent A is of B, percentage change, sale price, original price before a discount and pre-tax amount, with formulas shown.' },
    faq: [
      { q: { vi: 'Giá sau khi giảm 20% là 800.000 thì giá gốc bao nhiêu?', en: 'A price is 80 after 20% off. What was the original price?' }, a: { vi: 'Lấy giá sau giảm chia cho (100 − % giảm) rồi nhân 100: 800.000 ÷ 80 × 100 = 1.000.000. Không cộng ngược 20% vào 800.000, vì 20% đó tính trên giá gốc.', en: 'Divide the sale price by (100 − discount %) and multiply by 100: 80 ÷ 80 × 100 = 100. Do not add 20% back to 80, because the 20% was taken from the original price.' } },
      { q: { vi: 'Số tiền đã gồm 10% thuế, phí thì trước khi cộng là bao nhiêu?', en: 'An amount includes 10% tax. What is it before tax?' }, a: { vi: 'Chia cho (100 + %) rồi nhân 100. Ví dụ 1.100.000 đã gồm 10%: 1.100.000 ÷ 110 × 100 = 1.000.000, phần cộng thêm là 100.000.', en: 'Divide by (100 + %) and multiply by 100. Example: 110 including 10% is 110 ÷ 110 × 100 = 100, so the added part is 10.' } },
      { q: { vi: 'Cách tính phần trăm tăng giảm?', en: 'How to calculate percentage change?' }, a: { vi: '(Giá trị mới − giá trị cũ) ÷ giá trị cũ × 100. Ví dụ 80 lên 100 là tăng 25%.', en: '(new − old) ÷ old × 100. From 80 to 100 is +25%.' } },
      { q: { vi: 'Giảm 20% rồi tăng 20% có về giá cũ không?', en: 'Does −20% then +20% return to the original?' }, a: { vi: 'Không. 100 giảm 20% còn 80, tăng 20% chỉ được 96.', en: 'No. 100 → 80 → 96.' } }
    ]
  },
  {
    id: 'countdown', section: 'life', icon: '⏳',
    slug: { vi: 'dem-nguoc-tet', en: 'countdown' },
    title: { vi: 'Đếm ngược Tết', en: 'Holiday Countdown' },
    seo: { vi: 'Đếm ngược Tết – còn bao nhiêu ngày nữa đến Tết', en: 'How Many Days Until Christmas? Holiday Countdown' },
    desc: { vi: 'Tết, lễ, ngày của bạn.', en: 'Tết, holidays, your date.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Xem còn bao nhiêu ngày, giờ, phút nữa đến Tết Nguyên đán, Giáng sinh, 30/4, 2/9 hoặc một ngày bất kỳ bạn chọn. Đồng hồ đếm ngược chạy trực tiếp.', en: 'See how many days, hours and minutes are left until Christmas, Lunar New Year (Tết), other holidays or any date you pick, with a live countdown timer.' },
    faq: [
      { q: { vi: 'Tết Nguyên đán được tính thế nào?', en: 'How is Tết dated?' }, a: { vi: 'Là ngày mùng 1 tháng Giêng âm lịch, tính theo múi giờ Việt Nam. Trang này tự tính từ lịch âm, không nhập tay.', en: 'It is day 1 of the first lunar month for Vietnam time; computed here from the lunar calendar.' } },
      { q: { vi: 'Có tạo đếm ngược riêng được không?', en: 'Can I make my own countdown?' }, a: { vi: 'Có. Nhập tên và ngày, rồi gửi link cho bạn bè, link giữ nguyên sự kiện.', en: 'Yes. Enter a name and date, then share the link.' } }
    ]
  },
  {
    id: 'electric', section: 'life', icon: '⚡',
    slug: { vi: 'tinh-tien-dien', en: 'electricity-bill-calculator' },
    title: { vi: 'Tính tiền điện', en: 'Electricity Bill' },
    seo: { vi: 'Tính tiền điện online – giá điện sinh hoạt 5 bậc mới nhất', en: 'Vietnam Electricity Bill Calculator – residential tiers' },
    desc: { vi: '5 bậc giá EVN, tính ngược từ hóa đơn.', en: 'EVN 5 tiers, reverse from bill.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib/electric.js (QĐ 2892/QĐ-BCT, Phụ lục mục 4, áp dụng từ 01/11/2026).
    meta: { vi: 'Nhập số kWh để ra tiền điện theo biểu giá sinh hoạt 5 bậc áp dụng từ 1/11/2026 (QĐ 2892/QĐ-BCT), cộng VAT; hoặc nhập số tiền hóa đơn để tính ngược số kWh.', en: 'Get a Vietnam household power bill from kWh on the 5-tier EVN tariff from 1 Nov 2026 (Decision 2892/QĐ-BCT) plus VAT, or enter the bill to find the kWh.' },
    faq: [
      { q: { vi: 'Giá điện sinh hoạt hiện nay bao nhiêu?', en: 'What is the current residential price?' }, a: { vi: 'Từ 1/11/2026 theo Quyết định 2892/QĐ-BCT: 1.901 đ/kWh (0–100 kWh), 2.289 đ (101–200), 2.894 đ (201–400), 3.456 đ (401–700) và 3.844 đ/kWh từ 701 kWh, chưa gồm thuế GTGT.', en: 'Since 1 Nov 2026 (Decision 2892/QĐ-BCT): 1,901 VND/kWh for 0–100 kWh up to 3,844 VND/kWh from 701 kWh, before VAT.' } },
      { q: { vi: 'Đã áp dụng giá điện 5 bậc chưa?', en: 'Is the 5-tier tariff in effect?' }, a: { vi: 'Rồi. Biểu 5 bậc theo cơ cấu của Quyết định 14/2025/QĐ-TTg áp dụng từ 1/11/2026 (Quyết định 2892/QĐ-BCT). Cùng lượng điện, hộ dùng đến 902 kWh/tháng trả ít hơn biểu 6 bậc cũ, giảm nhiều nhất 77.900 đ (chưa thuế) ở mức 700 kWh; từ 903 kWh trở lên trả nhiều hơn.', en: 'Yes, from 1 Nov 2026 (Decision 2892/QĐ-BCT). For the same usage, homes using up to 902 kWh a month pay less than on the old 6 tiers; from 903 kWh they pay more.' } },
      { q: { vi: 'Vì sao tiền điện mùa hè tăng vọt?', en: 'Why do summer bills jump?' }, a: { vi: 'Giá tăng theo bậc: kWh từ 401 đến 700 giá 3.456 đ, từ 701 kWh giá 3.844 đ, khoảng gấp đôi bậc 1 (1.901 đ). Dùng thêm 100 kWh ở bậc cao tốn hơn nhiều so với ở bậc thấp.', en: 'Higher tiers cost up to about twice tier 1 (3,844 vs 1,901 VND/kWh), so extra usage is expensive.' } }
    ]
  },
  {
    id: 'pregnancy', section: 'life', icon: '🤰',
    slug: { vi: 'tinh-ngay-du-sinh', en: 'due-date-ovulation-calculator' },
    title: { vi: 'Ngày dự sinh & rụng trứng', en: 'Due Date & Ovulation' },
    seo: { vi: 'Tính ngày dự sinh, tuần thai & ngày rụng trứng online', en: 'Due Date, Pregnancy Week & Ovulation Calculator' },
    desc: { vi: 'Tuần thai, ngày dễ thụ thai.', en: 'Pregnancy week, fertile days.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tính ngày dự sinh từ kỳ kinh cuối, ngày thụ thai, kết quả siêu âm hoặc ngày chuyển phôi IVF; xem tuổi thai, mốc sàng lọc trước sinh và ngày rụng trứng.', en: 'Due date from your last period, conception date, an ultrasound or an IVF transfer date, with pregnancy week, screening windows and ovulation days.' },
    faq: [
      { q: { vi: 'Tính ngày dự sinh thế nào?', en: 'How is the due date calculated?' }, a: { vi: 'Quy tắc Naegele: ngày đầu kỳ kinh cuối + 280 ngày (40 tuần), cộng/trừ phần chu kỳ dài/ngắn hơn 28 ngày.', en: 'Naegele’s rule: last period + 280 days, adjusted for cycles longer or shorter than 28 days.' } },
      { q: { vi: 'Ngày dự sinh có chính xác không?', en: 'Is the due date exact?' }, a: { vi: 'Chỉ là ước tính; phần lớn em bé chào đời trong khoảng vài tuần quanh ngày này. Siêu âm 3 tháng đầu cho kết quả tin cậy hơn.', en: 'It is an estimate; first-trimester ultrasound is more reliable.' } },
      { q: { vi: 'Ngày nào dễ thụ thai nhất?', en: 'Which days are most fertile?' }, a: { vi: 'Khoảng 5 ngày trước và ngày rụng trứng, vì tinh trùng sống được vài ngày còn trứng sống khoảng 1 ngày. Không dùng cách này để tránh thai.', en: 'About 5 days before and the day of ovulation. Not a contraception method.' } },
      { q: { vi: 'Thai IVF tính ngày dự sinh thế nào?', en: 'How is an IVF due date calculated?' }, a: { vi: 'Lấy ngày chuyển phôi cộng 266 ngày rồi trừ tuổi phôi: phôi ngày 3 cộng 263 ngày, phôi ngày 5 cộng 261 ngày. Nếu biết ngày thụ thai thì cộng 266 ngày.', en: 'Transfer date + 266 days minus the embryo age: +263 days for a day-3 embryo, +261 for a day-5 embryo. From a known conception date, add 266 days.' } },
      // Bộ Y tế, Quyết định 2818/QĐ-BYT ngày 07/9/2026 (thay QĐ 1807/QĐ-BYT), Điều 4 k2.2 và Điều 5 k2.1.
      { q: { vi: 'Sàng lọc trước sinh làm vào tuần nào?', en: 'When is prenatal screening done?' }, a: { vi: 'Theo hướng dẫn của Bộ Y tế (Quyết định 2818/QĐ-BYT ngày 7/9/2026): sàng lọc 3 tháng đầu (siêu âm đo khoảng sáng sau gáy, double test) từ tuần 11 đến 13 tuần 6 ngày; NIPT có thể làm từ tuần 10; xét nghiệm máu 3 tháng giữa (bộ ba, bộ bốn) khi thai 14 đến 21 tuần. Công cụ đổi các mốc này ra ngày cụ thể.', en: 'Per Vietnam’s Ministry of Health guidance (Decision 2818/QĐ-BYT, 7 Sept 2026): first-trimester screening (nuchal scan, double test) from week 11 to 13 weeks 6 days; NIPT from week 10; second-trimester blood tests (triple/quad) at 14 to 21 weeks. The tool turns these into dates.' } }
    ]
  },
  {
    id: 'address', section: 'life', icon: '🗺️',
    slug: { vi: 'dia-chi-sau-sap-nhap', en: 'vietnam-province-merger-2025' },
    title: { vi: 'Tra cứu phường, xã sau sáp nhập', en: 'Ward Lookup After Merger' },
    seo: { vi: 'Tra cứu phường, xã mới sau sáp nhập 2025 – địa chỉ mới của bạn', en: 'Vietnam 2025 Merger – old ward to new ward and address' },
    desc: { vi: 'Phường, xã cũ nay tên gì.', en: 'Old ward to new ward.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Gõ tên phường, xã cũ (có hoặc không dấu) để biết nay thuộc phường, xã nào trong 3.321 đơn vị mới từ 1/7/2025 và chép địa chỉ mới để ghi giấy tờ.', en: 'Type a former Vietnamese ward or commune (accents optional) to find its new ward among the 3,321 units from 1 July 2025 and copy the new address.' },
    faq: [
      { q: { vi: 'Cả nước có bao nhiêu xã, phường sau sáp nhập?', en: 'How many wards and communes now?' }, a: { vi: '3.321 đơn vị cấp xã gồm 2.621 xã, 687 phường và 13 đặc khu, hình thành từ 10.035 xã, phường, thị trấn cũ.', en: '3,321 units: 2,621 communes, 687 wards and 13 special zones, formed from 10,035 former units.' } },
      { q: { vi: 'Cả nước còn bao nhiêu tỉnh, thành?', en: 'How many provinces now?' }, a: { vi: '34 (28 tỉnh, 6 thành phố) theo Nghị quyết 202/2025/QH15; chính quyền mới hoạt động từ 1/7/2025.', en: '34 (28 provinces, 6 cities) under Resolution 202/2025/QH15, from 1 July 2025.' } },
      { q: { vi: 'Địa chỉ mới viết thế nào?', en: 'How to write the new address?' }, a: { vi: 'Bỏ cấp huyện: Số nhà, đường, xã/phường, tỉnh/thành phố. Ví dụ: 12 Lê Lợi, phường X, TP. Hồ Chí Minh.', en: 'Drop the district: street, ward/commune, province.' } },
      { q: { vi: 'Có phải đổi CCCD, giấy tờ không?', en: 'Must I update my ID?' }, a: { vi: 'Không bắt buộc. Giấy tờ đã cấp vẫn còn giá trị sử dụng; khi cấp đổi theo nhu cầu sẽ ghi địa chỉ mới.', en: 'No; existing documents remain valid.' } }
    ]
  },
  {
    id: 'age', section: 'life', icon: '🎂',
    slug: { vi: 'tinh-tuoi', en: 'age-calculator' },
    title: { vi: 'Tính tuổi', en: 'Age Calculator' },
    seo: { vi: 'Tính tuổi theo ngày sinh – bao nhiêu tuổi, bao nhiêu ngày', en: 'Age Calculator by Date of Birth – years, months, days' },
    desc: { vi: 'Tuổi chính xác, sinh nhật tới.', en: 'Exact age, next birthday.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Nhập ngày sinh để biết chính xác bạn bao nhiêu tuổi tính theo năm, tháng, ngày, tổng số ngày đã sống và còn bao nhiêu ngày đến sinh nhật kế tiếp.', en: 'Enter a date of birth to get exact age in years, months and days, total days lived and how many days remain until the next birthday. Free and instant.' },
    faq: [
      { q: { vi: 'Tính tuổi chính xác thế nào?', en: 'How is exact age calculated?' }, a: { vi: 'Đếm số tháng trọn kể từ ngày sinh, phần còn lại tính bằng ngày. Tháng không có ngày sinh (29–31) thì lấy ngày cuối tháng: sinh 31/1, đến 1/3 là 1 tháng 1 ngày.', en: 'Count the whole months from the birth date, then the leftover days. If a month lacks the birth day (29–31), its last day is used: born 31 Jan, on 1 Mar you are 1 month 1 day older.' } },
      { q: { vi: 'Tuổi mụ khác tuổi thật thế nào?', en: 'What is East Asian age?' }, a: { vi: 'Tuổi mụ tính 1 tuổi lúc sinh và cộng thêm 1 tuổi mỗi Tết âm lịch, nên thường hơn tuổi thật 1–2 tuổi. Công cụ tự tính tuổi mụ và năm sinh âm lịch (can chi, con giáp); sinh trước Tết thì thuộc năm âm lịch trước.', en: 'Traditional age counts 1 at birth and adds a year at each Lunar New Year. The tool shows it with the lunar birth year; births before Tết belong to the previous lunar year.' } }
    ]
  },
  {
    id: 'datediff', section: 'life', icon: '📆',
    slug: { vi: 'tinh-khoang-cach-ngay', en: 'date-calculator' },
    title: { vi: 'Tính số ngày', en: 'Date Calculator' },
    seo: { vi: 'Tính số ngày giữa hai ngày, cộng trừ ngày, ngày làm việc', en: 'Date Calculator – days between dates, add days, workdays' },
    desc: { vi: 'Khoảng cách, cộng trừ ngày.', en: 'Days between, add days.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Đếm số ngày, tuần, tháng giữa hai mốc; cộng hoặc trừ ngày từ một ngày bất kỳ; đếm ngày làm việc, trừ cuối tuần và ngày lễ, Tết năm 2027.', en: 'Count days, weeks and months between two dates, add or subtract days from any date, and count business days excluding weekends. Handy for deadlines.' },
    faq: [
      { q: { vi: 'Có tính cả ngày cuối không?', en: 'Is the end date included?' }, a: { vi: 'Mặc định không. Chọn "Tính cả ngày cuối" khi cần đếm cả hai đầu, ví dụ số ngày nghỉ phép.', en: 'Not by default; tick "Include end date" to count both ends.' } },
      { q: { vi: 'Ngày làm việc tính thế nào?', en: 'How are business days counted?' }, a: { vi: 'Mặc định từ thứ Hai đến thứ Sáu, có lựa chọn tính cả thứ Bảy. Công cụ trừ ngày lễ, Tết và ngày nghỉ bù của năm 2027 (Điều 111, 112 Bộ luật Lao động 2019, Nghị quyết 28/2026/QH16, Thông báo 11483/TB-BNV) và ghi rõ đã trừ những ngày nào. Phần thuộc năm khác chưa trừ ngày lễ.', en: 'Monday to Friday by default, with an option to count Saturdays. You can also skip Vietnamese public holidays: the data covers 2027 only, and the result lists the days that were skipped.' } }
    ]
  },
  {
    id: 'convert', section: 'life', icon: '📏',
    slug: { vi: 'doi-don-vi', en: 'unit-converter' },
    title: { vi: 'Đổi đơn vị', en: 'Unit Converter' },
    seo: { vi: 'Đổi đơn vị: sào, công ra m², chỉ vàng ra gam, cm sang inch', en: 'Unit Converter – cm to inches, kg to lbs, °F to °C' },
    desc: { vi: 'Sào, chỉ vàng, lạng, cm, inch.', en: 'Length, weight, temperature.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Đổi sào, mẫu, công ra m² theo từng vùng; chỉ, lượng vàng ra gam; lạng, yến, tạ ra kg; cùng cm – inch, kg – pound, °C – °F. Kết quả hiện ngay khi gõ.', en: 'Convert length, weight, temperature, area and volume between metric and imperial units: cm, inches, feet, kg, lbs, °C and °F. Results update as you type.' },
    faq: [
      // Sào, mẫu, công: đơn vị tập quán theo vùng; chỉ, lượng: Phụ lục IV NĐ 86/2012/NĐ-CP – số liệu và nguồn ở src/lib/units.js.
      { q: { vi: '1 sào bằng bao nhiêu m²?', en: 'How many m² is one sào?' }, a: { vi: 'Tùy vùng: sào Bắc Bộ 360 m², sào Trung Bộ khoảng 500 m² (có tài liệu ghi 497 m²), Nam Bộ gọi là công, 1 công = 1.000 m². Ở cả ba vùng 1 mẫu = 10 sào. Đây là đơn vị tập quán, không phải đơn vị đo pháp định, nên hãy chọn đúng vùng khi đổi.', en: 'It depends on the region: 360 m² in the North, about 500 m² in Central Vietnam (some sources say 497 m²) and 1,000 m² in the South, where it is called a công. These are customary units, not legal ones.' } },
      { q: { vi: '1 chỉ vàng bằng bao nhiêu gam?', en: 'How many grams is one chỉ of gold?' }, a: { vi: '1 chỉ = 3,75 g; 1 lượng (1 cây) = 10 chỉ = 37,5 g; 1 phân = 0,375 g, theo Phụ lục IV Nghị định 86/2012/NĐ-CP.', en: '1 chỉ = 3.75 g; 1 lượng (cây, tael) = 10 chỉ = 37.5 g, under Decree 86/2012/NĐ-CP, Appendix IV.' } },
      { q: { vi: '1 lạng, 1 yến, 1 tạ bằng bao nhiêu?', en: 'What are lạng, yến and tạ?' }, a: { vi: '1 lạng = 100 g, 1 yến = 10 kg, 1 tạ = 100 kg, 1 tấn = 1.000 kg. Một cân là 1 kg, tức 10 lạng.', en: 'Vietnamese market units: 1 lạng = 100 g, 1 yến = 10 kg, 1 tạ = 100 kg, 1 tấn = 1,000 kg.' } },
      { q: { vi: '1 inch bằng bao nhiêu cm?', en: 'How many cm in an inch?' }, a: { vi: 'Đúng 2,54 cm (định nghĩa quốc tế từ 1959).', en: 'Exactly 2.54 cm (international definition since 1959).' } },
      { q: { vi: '1 kg bằng bao nhiêu pound?', en: 'How many pounds in a kg?' }, a: { vi: 'Khoảng 2,2046 lb; 1 lb = 0,45359237 kg.', en: 'About 2.2046 lb; 1 lb = 0.45359237 kg exactly.' } },
      { q: { vi: 'Đổi độ F sang độ C thế nào?', en: 'How to convert °F to °C?' }, a: { vi: '°C = (°F − 32) × 5/9. Ví dụ 100°F ≈ 37,8°C.', en: '°C = (°F − 32) × 5/9; 100°F ≈ 37.8°C.' } }
    ]
  },
  {
    id: 'tip', section: 'life', icon: '🧾',
    slug: { vi: 'tinh-tien-tip', en: 'tip-calculator' },
    title: { vi: 'Chia tiền hóa đơn', en: 'Tip Calculator' },
    seo: { vi: 'Chia tiền hóa đơn nhóm – có phí phục vụ, VAT, làm tròn', en: 'Tip Calculator – tip and split the bill' },
    desc: { vi: 'Chia đều, có phí phục vụ, VAT.', en: 'Tip and split the bill.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Nhập tiền hóa đơn và số người để biết mỗi người góp bao nhiêu. Tính thêm phí phục vụ, thuế VAT, tiền tip và làm tròn lên nghìn đồng cho dễ chuyển khoản.', en: 'Enter the bill, a tip percentage and the number of people to see the tip, the total and each person’s share, with rounding to make splitting easier.' },
    faq: [
      { q: { vi: 'Phí phục vụ và VAT được cộng thế nào?', en: 'How much should I tip in the US?' }, a: { vi: 'Công cụ tính phí phục vụ trên tiền món, rồi tính VAT trên tiền món cộng phí phục vụ, như cách nhiều nhà hàng ghi "giá chưa gồm phí phục vụ và VAT". Hóa đơn đã cộng sẵn thì nhập số tổng, để phí phục vụ là "Không có" và VAT là "Đã gồm trong hóa đơn".', en: 'Restaurants commonly 15–20%, 20%+ for great service. A custom, not a rule.' } },
      { q: { vi: 'Làm tròn thì tiền dư tính sao?', en: 'Tip before or after tax?' }, a: { vi: 'Phần mỗi người được làm tròn lên, nên tổng thu có thể nhiều hơn hóa đơn vài nghìn đồng. Công cụ ghi rõ số dư để cả nhóm biết và tự quyết định để lại làm tiền tip hay trả cho người ứng tiền.', en: 'Commonly on the pre-tax amount; many simply tip on the total.' } }
    ]
  },
  {
    id: 'area', section: 'life', icon: '📐',
    slug: { vi: 'tinh-dien-tich', en: 'area-calculator' },
    title: { vi: 'Tính diện tích', en: 'Area Calculator' },
    seo: { vi: 'Tính diện tích đất 4 cạnh, hình chữ nhật, tam giác, tròn', en: 'Area Calculator – rectangle, triangle, circle, trapezoid' },
    desc: { vi: 'Diện tích, chu vi, công thức.', en: 'Area, perimeter, formula.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tính diện tích, chu vi hình vuông, chữ nhật, tam giác, tròn, hình thang và mảnh đất 4 cạnh không đều; đổi ra sào, mẫu, công. Có công thức để kiểm tra lại.', en: 'Find the area and perimeter of squares, rectangles, triangles, circles and trapezoids from your measurements, with the formula and worked steps.' },
    faq: [
      { q: { vi: 'Tính diện tích mảnh đất 4 cạnh không đều thế nào?', en: 'How do I find the area of an irregular four-sided plot?' }, a: { vi: 'Đo 4 cạnh và một đường chéo. Đường chéo chia thửa đất thành hai tam giác; tính mỗi tam giác bằng công thức Heron rồi cộng lại. Chỉ biết 4 cạnh thì chưa đủ, vì hình có thể xô lệch mà độ dài cạnh không đổi. Kết quả đổi được ra sào, mẫu, công theo từng vùng.', en: 'Measure the four sides and one diagonal. The diagonal splits the plot into two triangles; find each with Heron’s formula and add them. Four sides alone are not enough, because the shape can flex without the sides changing.' } },
      { q: { vi: 'Công thức diện tích hình tam giác?', en: 'Triangle area formula?' }, a: { vi: 'S = đáy × chiều cao ÷ 2. Nếu chỉ biết 3 cạnh, dùng công thức Heron: S = √(p(p−a)(p−b)(p−c)), với p là nửa chu vi.', en: 'A = base × height ÷ 2, or Heron’s formula from three sides.' } },
      { q: { vi: '1 mét vuông bằng bao nhiêu cm²?', en: 'How many cm² in 1 m²?' }, a: { vi: '1 m² = 10.000 cm²; 1 ha = 10.000 m².', en: '1 m² = 10,000 cm²; 1 ha = 10,000 m².' } }
    ]
  },
  {
    id: 'gpa', section: 'life', icon: '🎓',
    slug: { vi: 'tinh-diem-gpa', en: 'gpa-calculator' },
    title: { vi: 'Tính GPA', en: 'GPA Calculator' },
    seo: { vi: 'Tính điểm GPA hệ 4 từ thang 10 – xếp loại tốt nghiệp', en: 'GPA Calculator – 10-point to 4.0 scale' },
    desc: { vi: 'Đổi hệ 10 sang hệ 4, xếp loại.', en: '10-point to 4.0, class.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Nhập điểm thang 10 và tín chỉ từng môn để ra GPA hệ 4, điểm chữ A–F, xếp loại; tính GPA tích lũy và điểm cần đạt ở các tín chỉ còn lại để lên loại Giỏi.', en: 'Enter 10-point grades and credits per course to get your 4.0-scale GPA, letter grades and class, plus the GPA you need over your remaining credits.' },
    // Số liệu: TT 08/2021/TT-BGDĐT Điều 9, 10, 14 (khóa tuyển sinh trước 2026); TT 56/2026/TT-BGDĐT Điều 12, 13, 17
    // (hiệu lực 07/7/2026, khóa từ 2026) – xem src/lib/gpa.js.
    faq: [
      { q: { vi: 'GPA bao nhiêu thì bằng giỏi?', en: 'What GPA is "very good"?' }, a: { vi: 'Theo khoản 5 Điều 10 Thông tư 08/2021/TT-BGDĐT (khóa tuyển sinh trước 2026) và khoản 5 Điều 13 Thông tư 56/2026/TT-BGDĐT (khóa từ 2026), trên thang 4: Xuất sắc từ 3,6; Giỏi từ 3,2 đến dưới 3,6; Khá từ 2,5; Trung bình từ 2,0; Yếu từ 1,0; dưới 1,0 là Kém. Hạng tốt nghiệp Xuất sắc, Giỏi bị giảm một mức nếu học phần phải học lại vượt 5% tổng tín chỉ (khóa từ 2026: quá 10% khối lượng chương trình) hoặc bị kỷ luật từ cảnh cáo. Trường bạn có thể quy định chi tiết hơn.', en: 'On the 4.0 scale: Excellent from 3.6, Very good from 3.2, Good from 2.5, Average from 2.0, Weak from 1.0, Poor below 1.0 (Art. 10(5) of Circular 08/2021 for intakes before 2026; Art. 13(5) of Circular 56/2026 for 2026 onward). Excellent and Very good degrees drop one level if retaken courses exceed 5% of credits (10% for 2026+ intakes) or after disciplinary action.' } },
      { q: { vi: 'Đổi điểm hệ 10 sang hệ 4 thế nào?', en: 'How to convert 10-point to 4.0?' }, a: { vi: 'Mỗi môn đổi sang điểm chữ (A từ 8,5 = 4; B từ 7,0 = 3; C từ 5,5 = 2; D từ 4,0 = 1; dưới 4,0 là F = 0; nhiều trường thêm B+, C+, D+), rồi lấy trung bình có trọng số tín chỉ. Điểm học phần làm tròn 1 chữ số thập phân theo TT 08/2021, 2 chữ số theo TT 56/2026.', en: 'Convert each course to a letter (A from 8.5 = 4; B from 7.0 = 3; C from 5.5 = 2; D from 4.0 = 1; below 4.0 is F = 0; many universities add B+, C+, D+), then take the credit-weighted average.' } },
      { q: { vi: 'Cần bao nhiêu điểm ở các tín chỉ còn lại để đạt loại Giỏi?', en: 'What GPA do I need over my remaining credits?' }, a: { vi: 'Điểm cần = (mục tiêu × tổng tín chỉ − GPA hiện tại × tín chỉ đã tích lũy) / tín chỉ còn lại. Ví dụ GPA 3,05 sau 90 tín chỉ, còn 40 tín chỉ: muốn đạt 3,2 cần (3,2 × 130 − 3,05 × 90) / 40 = 3,54, tức hầu hết phải từ B+ (3,5) kèm vài môn điểm A. Muốn Xuất sắc (3,6) cần 4,84, vượt thang 4 nên không thể đạt.', en: 'Needed GPA = (target × total credits − current GPA × credits earned) / credits remaining. Example: 3.05 after 90 credits with 40 left needs (3.2 × 130 − 3.05 × 90) / 40 = 3.54 to reach 3.2; reaching 3.6 would need 4.84, which is impossible on a 4.0 scale.' } },
      { q: { vi: 'Môn học lại và môn không tính điểm được tính vào GPA thế nào?', en: 'How do retakes and non-counted courses affect the GPA?' }, a: { vi: 'Điểm trung bình tính theo điểm chính thức của học phần. Với khóa trước 2026, học phần không đạt phải học lại và điểm lần học cuối là điểm chính thức (điểm a khoản 4 Điều 9 TT 08/2021); học cải thiện điểm do trường quy định. Điểm P, I, X, R và học phần ngoài chương trình đào tạo không tính vào điểm trung bình. Trong công cụ, hãy đánh dấu "điểm cũ đã học lại" hoặc "không tính GPA" cho các dòng đó.', en: 'The GPA uses each course\'s official grade. For intakes before 2026 a failed course must be retaken and the last attempt is the official grade (Art. 9(4)(a), Circular 08/2021); grade-improvement retakes follow each university\'s rules. P, I, X, R grades and courses outside the programme are not counted. Mark such rows as "old attempt" or "not counted" in the tool.' } }
    ]
  },
  {
    id: 'ielts', section: 'life', icon: '🇬🇧',
    slug: { vi: 'tinh-diem-ielts', en: 'ielts-band-calculator' },
    title: { vi: 'Tính điểm IELTS', en: 'IELTS Overall Calculator' },
    seo: { vi: 'Cách tính overall IELTS – làm tròn điểm đúng quy tắc', en: 'IELTS Overall Band Score Calculator' },
    desc: { vi: 'Overall từ 4 kỹ năng.', en: 'Overall from 4 skills.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Nhập band 4 kỹ năng hoặc số câu đúng Listening, Reading (trên 40) để ra band ước tính và overall IELTS; làm tròn lẻ .25 lên .5, lẻ .75 lên band kế tiếp.', en: 'Enter four skill bands, or correct answers out of 40 for Listening and Reading, to get estimated bands and the overall IELTS score with official rounding.' },
    // Số câu đúng → band: mức trung bình do ielts.org và IDP IELTS công bố (đọc 02/12/2026), xem src/lib/ielts.js.
    faq: [
      { q: { vi: 'Overall IELTS làm tròn thế nào?', en: 'How is the IELTS overall rounded?' }, a: { vi: 'Lấy trung bình 4 kỹ năng rồi làm tròn đến nửa band gần nhất. Phần lẻ .25 làm tròn lên .5, .75 làm tròn lên số nguyên kế tiếp. Ví dụ trung bình 6,25 → 6,5; 6,75 → 7,0; 6,125 → 6,0.', en: 'Average of four bands, rounded to the nearest half band; .25 rounds up to .5 and .75 up to the next whole band.' } },
      { q: { vi: '30 câu đúng Listening được mấy band?', en: 'What band is 30 correct answers in Listening?' }, a: { vi: 'Khoảng band 7,0 (30–31 câu). Các mốc khác: 35–36 câu khoảng 8,0; 23–25 câu khoảng 6,0; 16–17 câu khoảng 5,0. Đây là mức trung bình IELTS công bố; số câu cần cho mỗi band thay đổi đôi chút theo từng đề.', en: 'About band 7.0 (30–31 correct). Other anchors: 35–36 is about 8.0, 23–25 about 6.0, 16–17 about 5.0. These are published averages; the exact marks vary slightly between test versions.' } },
      { q: { vi: 'Reading Academic và General Training quy đổi khác nhau thế nào?', en: 'How do Academic and General Training Reading differ?' }, a: { vi: 'Cùng số câu đúng, bài General Training cho band thấp hơn. Academic: 30–32 câu khoảng 7,0; 23–26 câu khoảng 6,0; 15–18 câu khoảng 5,0. General Training: 34–35 câu khoảng 7,0; 30–31 câu khoảng 6,0; 23–26 câu khoảng 5,0; 15–18 câu khoảng 4,0.', en: 'For the same raw score General Training gives a lower band. Academic: 30–32 correct is about 7.0, 23–26 about 6.0, 15–18 about 5.0. General Training: 34–35 about 7.0, 30–31 about 6.0, 23–26 about 5.0, 15–18 about 4.0.' } },
      { q: { vi: 'Overall 6.5 cần điểm từng kỹ năng thế nào?', en: 'What skill bands give an overall 6.5?' }, a: { vi: 'Tổng 4 kỹ năng từ 25 đến 26,5 (trung bình từ 6,25 đến dưới 6,75). Ví dụ 6,5 – 6,5 – 6,0 – 6,0 (tổng 25) hoặc 7,0 – 7,0 – 6,0 – 5,5 (tổng 25,5). Tổng 27 trở lên thành overall 7,0.', en: 'A total of 25 to 26.5 across the four skills (average 6.25 to below 6.75), e.g. 6.5, 6.5, 6.0, 6.0. A total of 27 or more gives 7.0.' } }
    ]
  },
  {
    id: 'holidays', section: 'life', icon: '🏖️',
    slug: { vi: 'lich-nghi-le-2027', en: 'vietnam-public-holidays-2027' },
    title: { vi: 'Lịch nghỉ lễ 2027', en: 'Vietnam Holidays 2027' },
    seo: { vi: 'Lịch nghỉ lễ, Tết 2027: mỗi dịp nghỉ mấy ngày, nghỉ bù', en: 'Vietnam Public Holidays 2027' },
    desc: { vi: 'Tết, 30/4, 2/9, 24/11 – còn mấy ngày.', en: 'Tết, 30/4, 2/9, 24/11 dates.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib/holidays-vn.js (Điều 112 BLLĐ 2019 + Điều 2 khoản 1 NQ 28/2026/QH16).
    meta: { vi: 'Lịch nghỉ lễ 2027 cho người nghỉ thứ Bảy, Chủ nhật: Tết 7 ngày, dịp 30/4 và Quốc khánh mỗi dịp 4 ngày, kèm nghỉ bù theo Điều 111 BLLĐ và số ngày còn lại.', en: 'Vietnam public holiday dates for 2027 – Tết, Hùng Kings Day, 30 April, 1 May, 2 September and Culture Day (24 November) – with the days left to each.' },
    faq: [
      { q: { vi: 'Tết Nguyên đán 2027 nghỉ mấy ngày?', en: 'How long is Tết 2027?' }, a: { vi: 'Cán bộ, công chức, viên chức nghỉ 7 ngày liên tục từ thứ Năm 04/02 đến thứ Tư 10/02/2027 (Thông báo 11483/TB-BNV). Doanh nghiệp tự chọn lịch, tối thiểu 5 ngày.', en: 'Public sector: 7 days, 4–10 Feb 2027.' } },
      // Số ngày nghỉ liên tục: tính theo Điều 111 khoản 3 BLLĐ 2019 (holidayBreaks trong src/lib/holidays-vn.js), chưa có thông báo hoán đổi.
      { q: { vi: '30/4 – 1/5/2027 nghỉ mấy ngày?', en: 'How long is the 30 April – 1 May 2027 break?' }, a: { vi: 'Ngày 30/4/2027 là thứ Sáu, 1/5 là thứ Bảy. Người nghỉ thứ Bảy, Chủ nhật được nghỉ bù thứ Hai 3/5 theo Điều 111 khoản 3 Bộ luật Lao động 2019, tức 4 ngày liên tục từ 30/4 đến hết 3/5. Người chỉ nghỉ Chủ nhật nghỉ 3 ngày, từ 30/4 đến 2/5. Đây là kết quả tính theo luật; chưa có thông báo hoán đổi ngày làm việc cho dịp này.', en: '30 April 2027 is a Friday and 1 May a Saturday. With a Saturday–Sunday weekly rest, Monday 3 May is a day in lieu under Labour Code Art. 111(3): 4 days, 30 April – 3 May. With Sunday-only rest it is 3 days. This is computed from the law; no working-day swap has been announced.' } },
      { q: { vi: 'Tết Dương lịch và Giỗ Tổ 2027 nghỉ mấy ngày?', en: 'How long are the New Year and Hung Kings breaks in 2027?' }, a: { vi: 'Ngày 1/1/2027 và Giỗ Tổ 16/4/2027 đều rơi vào thứ Sáu. Người nghỉ thứ Bảy, Chủ nhật có 3 ngày nghỉ liên tục mỗi dịp (1–3/1 và 16–18/4); người chỉ nghỉ Chủ nhật nghỉ 1 ngày.', en: '1 January and Hung Kings Day (16 April) both fall on a Friday in 2027: 3 days with a Saturday–Sunday weekly rest, 1 day with Sunday-only rest.' } },
      { q: { vi: 'Một năm có bao nhiêu ngày nghỉ lễ?', en: 'How many public holidays?' }, a: { vi: 'Theo Điều 112 Bộ luật Lao động 2019: Tết Dương lịch 1 ngày, Tết Âm lịch 5 ngày, Giỗ Tổ 1 ngày, 30/4 1 ngày, 1/5 1 ngày, Quốc khánh 2 ngày (11 ngày). Từ 1/7/2026 có thêm Ngày Văn hóa Việt Nam 24/11 theo Điều 2 Nghị quyết 28/2026/QH16 – tổng 12 ngày hưởng nguyên lương.', en: '12 paid days: 11 under the Labour Code 2019, Art. 112, plus Vietnam Culture Day (24 Nov) under Resolution 28/2026/QH16 from 1 Jul 2026.' } },
      { q: { vi: 'Ngày 24/11/2027 có được nghỉ không?', en: 'Is 24 November 2027 a day off?' }, a: { vi: 'Có. Ngày 24/11 hằng năm là Ngày Văn hóa Việt Nam; người lao động được nghỉ làm việc và hưởng nguyên lương (Điều 2 khoản 1 Nghị quyết 28/2026/QH16, hiệu lực 1/7/2026). Năm 2027 ngày này là thứ Tư.', en: 'Yes. 24 November is Vietnam Culture Day, a paid day off under Resolution 28/2026/QH16. In 2027 it falls on a Wednesday.' } }
    ]
  },
  {
    id: 'salary', section: 'finance', icon: '💵',
    slug: { vi: 'tinh-luong-gross-net', en: 'gross-net-salary-calculator' },
    title: { vi: 'Lương Gross – Net 2026', en: 'Gross – Net Salary 2026' },
    seo: { vi: 'Tính lương Gross sang Net 2026 – thuế TNCN, BHXH mới nhất', en: 'Vietnam Gross to Net Salary Calculator 2026 – PIT' },
    desc: { vi: 'Bảo hiểm, thuế TNCN, giảm trừ.', en: 'Insurance, income tax, deductions.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Đổi lương Gross ↔ Net theo giảm trừ gia cảnh 15,5 triệu, người phụ thuộc 6,2 triệu, biểu thuế 5 bậc từ 2026; trừ BHXH 8%, BHYT 1,5%, BHTN 1%.', en: 'Convert gross to net pay with the 2026 rules: VND 15.5m personal and 6.2m dependant deductions, 5 PIT brackets and 10.5% employee insurance.' },
    faq: [
      { q: { vi: "Lương bao nhiêu thì phải đóng thuế TNCN năm 2026?", en: "From what salary do you pay income tax in Vietnam in 2026?" }, a: { vi: "Người không có người phụ thuộc, đóng bảo hiểm trên toàn bộ lương bắt đầu có thuế khi lương Gross vượt khoảng 17,32 triệu đồng/tháng: sau khi trừ 10,5% bảo hiểm và 15,5 triệu đồng giảm trừ bản thân thì thu nhập tính thuế mới lớn hơn 0. Có 1 người phụ thuộc: khoảng 24,25 triệu đồng; 2 người phụ thuộc: khoảng 31,17 triệu đồng (mỗi người được giảm trừ 6,2 triệu đồng/tháng, Điều 10 Luật Thuế TNCN 109/2025/QH15).", en: "With no dependents and insurance paid on the full salary, PIT starts once gross pay exceeds about VND 17.32 million a month: only then is anything left after the 10.5% employee insurance and the VND 15.5 million personal deduction. With one dependent the threshold is about VND 24.25 million, with two about VND 31.17 million (VND 6.2 million per dependent per month; PIT Law 109/2025/QH15 Art. 10)." } },
      { q: { vi: "Lương Gross 20 triệu, 30 triệu, 50 triệu thì Net bao nhiêu?", en: "What is the net pay on a gross salary of 20, 30 or 50 million VND?" }, a: { vi: "Không có người phụ thuộc, đóng bảo hiểm trên toàn bộ lương: Gross 20 triệu → bảo hiểm 2.100.000 đ, thuế 120.000 đ, Net 17.780.000 đ. Gross 30 triệu → bảo hiểm 3.150.000 đ, thuế 635.000 đ, Net 26.215.000 đ. Gross 50 triệu → bảo hiểm 5.250.000 đ, thuế 2.425.000 đ, Net 42.325.000 đ.", en: "With no dependents and insurance on the full salary: gross 20 million → insurance 2,100,000, tax 120,000, net 17,780,000 VND. Gross 30 million → insurance 3,150,000, tax 635,000, net 26,215,000 VND. Gross 50 million → insurance 5,250,000, tax 2,425,000, net 42,325,000 VND." } },
      { q: { vi: "Biểu thuế TNCN 5 bậc năm 2026 như thế nào?", en: "What are the 5 PIT brackets for 2026?" }, a: { vi: "Thu nhập tính thuế mỗi tháng đến 10 triệu đồng chịu thuế suất 5%; trên 10 đến 30 triệu 10%; trên 30 đến 60 triệu 20%; trên 60 đến 100 triệu 30%; trên 100 triệu 35% (Điều 9 Luật Thuế TNCN 109/2025/QH15, áp dụng cho tiền lương từ kỳ tính thuế 2026). Thuế tính lũy tiến từng phần: mỗi phần thu nhập chỉ chịu thuế suất của bậc đó.", en: "Monthly assessable income up to VND 10 million is taxed at 5%; over 10 to 30 million at 10%; over 30 to 60 million at 20%; over 60 to 100 million at 30%; over 100 million at 35% (PIT Law 109/2025/QH15 Art. 9, applied to salaries from tax period 2026). The tax is progressive: each slice of income is taxed at its own rate." } },
      { q: { vi: "Thử việc, hợp đồng dưới 3 tháng bị trừ thuế bao nhiêu?", en: "How much tax is withheld on probation or a contract under 3 months?" }, a: { vi: "Cá nhân cư trú không ký hợp đồng lao động hoặc ký hợp đồng dưới 3 tháng, mỗi lần được trả từ 5 triệu đồng trở lên thì bị khấu trừ 10% trên thu nhập trước khi nhận (khoản 2 Điều 50 NĐ 253/2026/NĐ-CP). Nếu chỉ có thu nhập thuộc diện này và ước tính thu nhập cả năm sau giảm trừ gia cảnh chưa đến mức phải nộp thuế, bạn có thể làm bản cam kết gửi nơi trả thu nhập để tạm chưa khấu trừ. Hợp đồng từ 3 tháng trở lên thì khấu trừ theo biểu lũy tiến.", en: "A resident with no labour contract or a contract under 3 months has 10% withheld from each payment of VND 5 million or more (Decree 253/2026/ND-CP Art. 50(2)). If that is your only income and your estimated annual income after family deductions is below the taxable level, you can give the payer a written commitment so that no tax is withheld for now. Contracts of 3 months or more are withheld under the progressive schedule." } },
      { q: { vi: "Phụ cấp nào không tính thuế TNCN?", en: "Which allowances are not subject to PIT?" }, a: { vi: "Ví dụ: tiền ăn giữa ca, ăn trưa đến 1,2 triệu đồng/người/tháng từ 01/7/2026 (bữa ăn do công ty tự tổ chức thì không tính vào thu nhập); khoản khoán điện thoại, trang phục, công tác phí, văn phòng phẩm trong mức quy định; phụ cấp độc hại, nguy hiểm, phụ cấp khu vực, thu hút theo mức Nhà nước quy định; tiền làm thêm giờ, làm đêm trong giới hạn của pháp luật lao động (Điều 8, Điều 26 NĐ 253/2026/NĐ-CP). Nhập tổng các khoản này vào ô \"Phụ cấp không chịu thuế\" trong phần Tùy chọn nâng cao.", en: "Examples: mid-shift or lunch allowances up to VND 1.2 million per person per month from 1 July 2026 (meals organised by the employer are not income); fixed phone, uniform, business-travel and stationery allowances within the permitted levels; hazardous-work, regional and attraction allowances at the levels set by the State; overtime and night-work pay within the Labour Code limits (Decree 253/2026/ND-CP Art. 8 and 26). Enter the total in \"Tax-exempt allowances\" under Advanced." } },
      { q: { vi: "Người nước ngoài làm việc tại Việt Nam tính lương Net thế nào?", en: "How is net pay calculated for a foreigner working in Vietnam?" }, a: { vi: "Cá nhân cư trú (có mặt tại Việt Nam từ 183 ngày trong năm dương lịch hoặc trong 12 tháng liên tục kể từ ngày đầu đến, hoặc có nơi ở thường xuyên) tính thuế theo biểu lũy tiến và được giảm trừ gia cảnh như người Việt Nam. Cá nhân không cư trú nộp 20% trên tiền lương từ công việc tại Việt Nam, không có giảm trừ (Điều 2, Điều 21 Luật Thuế TNCN 109/2025/QH15). Người lao động nước ngoài không thuộc đối tượng tham gia bảo hiểm thất nghiệp (Điều 2, Điều 31 Luật Việc làm 74/2025/QH15). Chọn loại người lao động trong phần Tùy chọn nâng cao.", en: "A tax resident (in Vietnam for 183 days or more in the calendar year or in 12 consecutive months from first arrival, or with a regular residence here) is taxed on the progressive schedule with family deductions, like a Vietnamese employee. A non-resident pays a flat 20% on salary earned for work in Vietnam, with no deductions (PIT Law 109/2025/QH15 Art. 2 and 21). Foreign employees are not covered by unemployment insurance (Employment Law 74/2025/QH15 Art. 2 and 31). Pick your case in the \"Employee\" selector." } }
    ]
  },
  {
    id: 'loan', section: 'finance', icon: '🏠',
    slug: { vi: 'tinh-lai-vay', en: 'loan-calculator' },
    title: { vi: 'Lãi vay & trả góp', en: 'Loan Calculator' },
    seo: { vi: 'Tính lãi vay mua nhà, mua xe – lịch trả nợ hàng tháng', en: 'Loan & Mortgage Calculator – monthly schedule' },
    desc: { vi: 'Lịch trả nợ từng tháng.', en: 'Monthly schedule.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tính tiền trả mỗi tháng, tổng lãi, lịch trả nợ theo dư nợ giảm dần, trả đều hoặc lãi phẳng; quy lãi phẳng ra lãi suất thực; thu nhập vay được bao nhiêu.', en: 'Monthly payment, total interest and schedule for declining-balance, equal-payment or flat-rate loans, the effective rate, and how much you can borrow.' },
    // Các con số ví dụ trong FAQ được test/loan.test.mjs tính lại bằng src/lib/loan.js – sửa công thức thì test sẽ báo.
    // Mức 40% thu nhập chỉ là thông lệ thẩm định của ngân hàng (không phải giới hạn luật định) và luôn phải ghi rõ như vậy.
    faq: [
      { q: { vi: 'Dư nợ giảm dần và trả đều (niên kim) khác nhau thế nào?', en: 'Declining balance vs equal payments (annuity)?' }, a: { vi: 'Cả hai đều tính lãi trên số nợ gốc còn lại. Gốc đều: mỗi tháng trả một phần gốc bằng nhau, tiền lãi giảm dần nên kỳ đầu cao nhất rồi nhẹ dần. Trả đều (niên kim): số tiền mỗi tháng như nhau, các kỳ đầu chủ yếu là lãi. Ví dụ vay 100 triệu, 12%/năm, 12 tháng: gốc đều trả 9.333.333 đ kỳ đầu, 8.416.667 đ kỳ cuối, tổng lãi 6.500.000 đ; trả đều trả 8.884.879 đ mỗi tháng, tổng lãi 6.618.546 đ.', en: 'Both charge interest on the remaining balance. Equal principal: the same slice of principal each month, so interest and the payment fall over time. Equal payments (annuity): the same amount every month, mostly interest at first. Example, 100 million VND at 12%/year over 12 months: equal principal pays 9,333,333 first and 8,416,667 last, total interest 6,500,000; equal payments are 8,884,879 a month, total interest 6,618,546.' } },
      { q: { vi: 'Lãi phẳng (tính trên dư nợ ban đầu) là gì?', en: 'What is a flat rate (interest on the original amount)?' }, a: { vi: 'Tiền lãi mỗi tháng luôn tính trên số tiền vay ban đầu, dù bạn đã trả bớt gốc. Cách này thường gặp ở vay tiêu dùng và mua trả góp. Ví dụ vay 10 triệu, lãi phẳng 12%/năm (1%/tháng), 12 tháng: mỗi tháng trả 933.333 đ, tổng lãi 1.200.000 đ, tương đương khoảng 21,46%/năm nếu tính trên dư nợ giảm dần. Vì vậy không thể so thẳng 12% lãi phẳng với 12% của ngân hàng.', en: 'Interest is charged every month on the original loan amount, even after part of it has been repaid. It is common for consumer and instalment loans. Example, 10 million VND at a flat 12%/year (1%/month) over 12 months: 933,333 a month, total interest 1,200,000, which equals about 21.46%/year on a declining balance. A flat 12% cannot be compared directly with a bank’s 12%.' } },
      { q: { vi: 'Lãi suất 1,5%/tháng là bao nhiêu một năm?', en: 'What is 1.5% a month per year?' }, a: { vi: 'Nhân với 12: 1,5%/tháng là 18%/năm. Nếu đó là lãi phẳng thì chi phí thật cao hơn nhiều: vay 20 triệu trong 12 tháng trả 1.966.667 đ mỗi tháng, tổng lãi 3.600.000 đ, tương đương khoảng 31,72%/năm tính trên dư nợ giảm dần. Chọn đơn vị %/tháng và cách tính Lãi phẳng trong công cụ để xem con số của bạn.', en: 'Multiply by 12: 1.5%/month is 18%/year. If it is a flat rate the real cost is much higher: 20 million VND over 12 months costs 1,966,667 a month, total interest 3,600,000, about 31.72%/year on a declining balance. Pick %/month and the flat-rate method in the tool to see your own figures.' } },
      { q: { vi: 'Hết thời gian ưu đãi thì lãi suất tính thế nào?', en: 'What happens when the promotional rate ends?' }, a: { vi: 'Sau ưu đãi, khoản vay thường chuyển sang lãi suất thả nổi ghi trong hợp đồng và được điều chỉnh định kỳ. Nhập số tháng ưu đãi, lãi suất ưu đãi và lãi suất sau ưu đãi để thấy kỳ trả tăng bao nhiêu. Ví dụ vay 1 tỷ trong 20 năm, trả đều, 12 tháng đầu 7,5%/năm rồi 10%/năm: năm đầu trả 8.055.932 đ mỗi tháng, sau đó khoảng 9.592.474 đ.', en: 'The loan usually moves to the floating rate set in the contract, which is adjusted periodically. Enter the promo months, promo rate and the rate afterwards to see the jump. Example, 1 billion VND over 20 years with equal payments, 7.5%/year for 12 months then 10%/year: 8,055,932 a month in year one, then about 9,592,474.' } },
      { q: { vi: 'Lương 20 triệu vay mua nhà được bao nhiêu?', en: 'How much can I borrow on a 20 million VND salary?' }, a: { vi: 'Nhiều ngân hàng ước lượng tổng tiền trả nợ mỗi tháng không quá khoảng 40% thu nhập. Đây là thông lệ thẩm định, không phải giới hạn do luật quy định, và mỗi ngân hàng có tiêu chí riêng. Với thu nhập 20 triệu/tháng, dành 40% (8 triệu) trả nợ, lãi 10%/năm, vay 20 năm trả đều thì vay được khoảng 828.996.950 đ. Dùng chế độ "Thu nhập vay được bao nhiêu" để tính với số của bạn.', en: 'Many banks assume total monthly repayments of no more than about 40% of income. That is a lending rule of thumb, not a legal limit, and each bank has its own criteria. On 20 million VND a month with 40% (8 million) for repayments, at 10%/year over 20 years with equal payments, you could borrow about 828,996,950 VND. Use the "How much can I borrow" mode for your own numbers.' } },
      { q: { vi: 'Trả nợ trước hạn có mất phí không?', en: 'Is there a fee for early repayment?' }, a: { vi: 'Thường có. Phí trả nợ trước hạn do ngân hàng và người vay thỏa thuận trong hợp đồng tín dụng, nhiều nơi tính theo phần trăm số tiền trả trước. Hãy hỏi rõ mức phí và thời gian áp dụng trước khi ký, nhất là khi bạn định trả sớm.', en: 'Usually yes. The early-repayment fee is agreed in the loan contract, often as a percentage of the amount repaid early. Ask for the fee and how long it applies before you sign, especially if you plan to repay early.' } }
    ]
  },
  {
    id: 'savings', section: 'finance', icon: '🏦',
    slug: { vi: 'tinh-lai-tiet-kiem', en: 'savings-interest-calculator' },
    title: { vi: 'Lãi tiết kiệm', en: 'Savings Interest' },
    seo: { vi: 'Tính lãi tiết kiệm ngân hàng – gửi bao nhiêu nhận bao nhiêu', en: 'Bank Savings Interest Calculator' },
    desc: { vi: 'Gửi bao nhiêu, nhận bao nhiêu.', en: 'What your deposit earns.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Nhập số tiền gửi, lãi suất %/năm và kỳ hạn để biết tiền lãi nhận được, tổng tiền khi đáo hạn và lãi khi tái tục gốc lẫn lãi qua nhiều kỳ.', en: 'Enter a deposit, annual rate and term to see the interest earned, the balance at maturity and how much more you get by rolling principal and interest over.' },
    faq: [
      { q: { vi: 'Cách tính lãi tiết kiệm ngân hàng?', en: 'How is savings interest calculated?' }, a: { vi: 'Lãi = tiền gửi × lãi suất năm × số tháng kỳ hạn ÷ 12. Ví dụ 100 triệu, 5,5%/năm, kỳ hạn 12 tháng: lãi 5,5 triệu.', en: 'Interest = deposit × annual rate × months ÷ 12.' } },
      { q: { vi: 'Tái tục gốc và lãi có lợi hơn không?', en: 'Does rolling over help?' }, a: { vi: 'Có: lãi kỳ trước được cộng vào gốc kỳ sau (lãi kép). Gửi càng lâu chênh lệch càng lớn.', en: 'Yes, interest compounds each term.' } },
      { q: { vi: 'Rút trước hạn có mất lãi không?', en: 'Early withdrawal?' }, a: { vi: 'Thường chỉ được hưởng lãi không kỳ hạn rất thấp cho phần rút trước hạn, tùy quy định từng ngân hàng.', en: 'Usually only the low demand rate applies; depends on the bank.' } }
    ]
  },
  {
    id: 'maternity', section: 'finance', icon: '👶',
    slug: { vi: 'tinh-tien-thai-san', en: 'maternity-benefit-calculator' },
    title: { vi: 'Tiền thai sản', en: 'Maternity Pay' },
    seo: { vi: 'Tính tiền thai sản 2026 – mẹ sinh con, bố nghỉ chăm vợ', en: 'Vietnam Maternity Benefit Calculator 2026' },
    desc: { vi: 'Mẹ 6–7 tháng, bố 5–14 ngày.', en: 'Mother 6–7 months, father 5–14 days.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    // Con thứ hai: Luật Dân số 113/2025/QH15 Điều 29 k1–k2, NĐ 168/2026/NĐ-CP Điều 2 k1 (hiệu lực 01/7/2026).
    meta: { vi: 'Mẹ nghỉ 6 tháng (sinh con thứ hai từ 1/7/2026: 7 tháng) hưởng 100% lương đóng BHXH bình quân, cộng trợ cấp 2 lần lương cơ sở mỗi con; bố nghỉ 5–14 ngày.', en: 'Mothers get 6 months (7 for a second child from 1 July 2026) at 100% of average insured pay plus 2× the base salary per child; fathers get 5 to 14 days.' },
    faq: [
      { q: { vi: 'Sinh con được nhận bao nhiêu tiền?', en: 'How much is maternity pay?' }, a: { vi: 'Mẹ nghỉ 6 tháng (sinh con thứ hai từ 1/7/2026: 7 tháng), mỗi tháng nhận 100% lương đóng BHXH bình quân 6 tháng trước khi nghỉ, cộng trợ cấp một lần 2 lần mức tham chiếu cho mỗi con (5.060.000 đ từ 1/7/2026).', en: '6 months (7 for a second child from 1 July 2026) at 100% of the 6-month insured average, plus 2× the reference level per child.' } },
      { q: { vi: 'Sinh con thứ hai được nghỉ mấy tháng?', en: 'How long is leave for a second child?' }, a: { vi: 'Từ 1/7/2026, mẹ sinh con thứ hai được nghỉ 7 tháng (sinh đôi: 8 tháng, theo hướng dẫn của Bộ Nội vụ), bố được nghỉ 10 ngày làm việc (Luật Dân số 113/2025/QH15). Điều kiện: khi sinh, mẹ đang có một con đẻ còn sống (Nghị định 168/2026/NĐ-CP).', en: 'From 1 July 2026: 7 months for the mother (8 for twins, per the Ministry of Home Affairs) and 10 working days for the father (Population Law 113/2025/QH15), if the mother has one living child at the birth (Decree 168/2026).' } },
      { q: { vi: 'Bố được nghỉ mấy ngày khi vợ sinh?', en: 'How many days for fathers?' }, a: { vi: '5 ngày làm việc nếu sinh thường; 7 ngày nếu sinh mổ hoặc con dưới 32 tuần; 10 ngày nếu sinh đôi hoặc (từ 1/7/2026) sinh con thứ hai; 14 ngày nếu sinh đôi phải mổ. Từ sinh ba, mỗi con thêm 3 ngày. Nghỉ trong 60 ngày kể từ ngày vợ sinh.', en: '5 working days; 7 for C-section or <32 weeks; 10 for twins or (from 1 July 2026) a second child; 14 for twins by C-section; +3 per baby from the third; within 60 days of birth.' } },
      { q: { vi: 'Điều kiện hưởng thai sản là gì?', en: 'Eligibility?' }, a: { vi: 'Đóng BHXH bắt buộc từ đủ 6 tháng trở lên trong 12 tháng trước khi sinh con.', en: 'At least 6 months of contributions in the 12 months before birth.' } },
      // Luật BHXH 41/2024/QH15 Điều 58 k1 đoạn 2, k4 (hiệu lực 01/7/2025); mức tham chiếu 2.530.000 đ từ 01/7/2026 (NĐ 161/2026/NĐ-CP).
      { q: { vi: 'Vợ không đóng BHXH, chồng có được tiền thai sản không?', en: 'The wife is not insured: does the husband get anything?' }, a: { vi: 'Có. Nếu chồng đã đóng BHXH bắt buộc đủ 6 tháng trong 12 tháng trước khi vợ sinh, chồng được trợ cấp một lần bằng 2 lần mức tham chiếu cho mỗi con (5.060.000 đ từ 1/7/2026, khoản 1 Điều 58 Luật BHXH 2024) và vẫn được nghỉ 5–14 ngày làm việc khi vợ sinh.', en: 'Yes. With 6 months of compulsory contributions in the 12 months before the birth, the husband receives a lump sum of 2× the reference level per child (5,060,000 VND from 1 July 2026, Art. 58(1)) on top of his 5 to 14 working days of leave.' } },
      // Luật BHXH 41/2024/QH15 Điều 94 k1, Điều 95 k1 (hiệu lực 01/7/2025).
      { q: { vi: 'Đóng BHXH tự nguyện có được thai sản không?', en: 'Does voluntary insurance cover maternity?' }, a: { vi: 'Có, từ 1/7/2025: 2.000.000 đồng cho mỗi con, nếu mẹ hoặc bố đã đóng BHXH tự nguyện đủ 6 tháng trong 12 tháng trước khi sinh (Điều 94, 95 Luật BHXH 2024). Không có tiền nghỉ theo tháng như BHXH bắt buộc.', en: 'Yes, since 1 July 2025: 2,000,000 VND per child when the mother or father has 6 months of voluntary contributions in the 12 months before the birth (Arts. 94–95). There is no monthly leave pay.' } }
    ]
  },
  {
    id: 'lumpsum', section: 'finance', icon: '💼',
    slug: { vi: 'tinh-bhxh-1-lan', en: 'social-insurance-lump-sum' },
    title: { vi: 'BHXH một lần', en: 'Social Insurance Lump Sum' },
    seo: { vi: 'Tính BHXH 1 lần theo Luật BHXH 2024 – rút được bao nhiêu', en: 'Vietnam Social Insurance Lump-Sum Withdrawal Calculator' },
    desc: { vi: 'Rút một lần được bao nhiêu.', en: 'What a lump-sum withdrawal pays.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Mỗi năm đóng trước 2014 được 1,5 tháng, từ 2014 được 2 tháng bình quân tiền lương (Điều 70 Luật BHXH 2024). Nhập số năm, lương để ra số tiền rút một lần.', en: 'Each insured year before 2014 pays 1.5 months and each year from 2014 pays 2 months of average salary (Art. 70, Social Insurance Law 2024). See your total.' },
    faq: [
      { q: { vi: 'Cách tính BHXH một lần?', en: 'How is it calculated?' }, a: { vi: 'Mỗi năm đóng trước 2014 được 1,5 tháng, từ 2014 được 2 tháng lương đóng BHXH bình quân (khoản 3 Điều 70 Luật BHXH 2024).', en: '1.5 months of average salary per year before 2014, 2 months per year from 2014.' } },
      { q: { vi: 'Khi nào được rút BHXH một lần?', en: 'When can I withdraw?' }, a: { vi: 'Ví dụ: đủ tuổi nghỉ hưu mà chưa đủ 15 năm đóng; ra nước ngoài định cư; bệnh hiểm nghèo; hoặc đã đóng trước 1/7/2025, nghỉ 12 tháng không đóng và chưa đủ 20 năm. Bắt đầu đóng từ 1/7/2025 thì không được rút chỉ vì nghỉ việc (khoản 1 Điều 70 Luật BHXH 2024).', en: 'E.g. retirement age with under 15 years, emigration, serious illness, or contributions before 1/7/2025 with a 12-month gap and under 20 years. Starting from 1/7/2025, leaving a job is not enough.' } },
      { q: { vi: 'Đóng chưa đủ 1 năm rút được bao nhiêu?', en: 'Under one year?' }, a: { vi: 'Bằng số tiền đã đóng, nhưng không quá 2 tháng lương đóng BHXH bình quân (điểm c khoản 3 Điều 70).', en: 'What you paid, capped at 2 months of average insured salary (Art. 70(3)(c)).' } },
      { q: { vi: 'Có nên rút BHXH một lần?', en: 'Should I withdraw?' }, a: { vi: 'Cân nhắc kỹ: rút rồi sẽ mất toàn bộ thời gian đóng để tính lương hưu và thẻ BHYT do quỹ cấp khi về hưu.', en: 'Think twice: you lose those years toward a pension.' } }
    ]
  },
  {
    id: 'pension', section: 'finance', icon: '👴',
    slug: { vi: 'tinh-luong-huu', en: 'pension-calculator' },
    title: { vi: 'Lương hưu', en: 'Pension' },
    seo: { vi: 'Tính lương hưu online theo Luật BHXH 2024 – nam, nữ', en: 'Vietnam Pension Calculator (Social Insurance Law 2024)' },
    desc: { vi: 'Tỷ lệ hưởng, tiền mỗi tháng.', en: 'Rate and monthly amount.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tỷ lệ hưởng lương hưu: nữ 45% khi đủ 15 năm đóng, nam 45% khi đủ 20 năm, mỗi năm thêm 2%, tối đa 75% (Điều 66 Luật BHXH 2024). Ra số tiền mỗi tháng.', en: 'Pension rate: women 45% at 15 insured years, men 45% at 20 years, then +2% per year up to 75% (Art. 66, Social Insurance Law 2024). See the monthly sum.' },
    faq: [
      { q: { vi: 'Đóng bao nhiêu năm được lương hưu?', en: 'How many years for a pension?' }, a: { vi: 'Tối thiểu 15 năm (Luật BHXH 2024, hiệu lực 1/7/2025), thay cho 20 năm trước đây.', en: 'At least 15 years since 1 July 2025.' } },
      { q: { vi: 'Tỷ lệ lương hưu tính thế nào?', en: 'How is the rate set?' }, a: { vi: 'Nữ: 45% khi đủ 15 năm, thêm 2%/năm. Nam: 40% khi đủ 15 năm, thêm 1%/năm đến 45% ở 20 năm, sau đó thêm 2%/năm. Tối đa 75%.', en: 'Women 45% at 15 years +2%/year; men 40% at 15, 45% at 20, then +2%/year; max 75%.' } },
      { q: { vi: 'Đóng bao lâu thì đạt 75%?', en: 'When do I reach 75%?' }, a: { vi: 'Nữ 30 năm, nam 35 năm. Mỗi năm đóng vượt được trợ cấp 1 lần bằng 0,5 tháng lương bình quân khi nghỉ hưu.', en: 'Women 30 years, men 35. Each extra year adds a lump sum of 0.5 month.' } },
      // Luật BHXH 41/2024/QH15 Điều 141 k11, k13 (hiệu lực 01/7/2025); lương cơ sở 2.530.000 đ: NĐ 161/2026/NĐ-CP (từ 01/7/2026).
      { q: { vi: 'Lương hưu thấp nhất là bao nhiêu?', en: 'Is there a minimum pension?' }, a: { vi: 'Người đã tham gia BHXH trước 1/7/2025 và có đủ 20 năm đóng BHXH bắt buộc trở lên (không tính năm đóng tự nguyện) được lương hưu ít nhất bằng mức tham chiếu, hiện là 2.530.000 đ/tháng (khoản 11 Điều 141 Luật BHXH 2024).', en: 'Those who joined social insurance before 1 July 2025 and have 20+ years of compulsory contributions (voluntary years do not count) get at least the reference level, now 2,530,000 VND/month (Art. 141(11)).' } },
      // Luật BHXH 41/2024/QH15 Điều 65 k1, Điều 66 k3 (hiệu lực 01/7/2025).
      { q: { vi: 'Nghỉ hưu trước tuổi bị trừ bao nhiêu?', en: 'How much is cut for early retirement?' }, a: { vi: 'Người suy giảm khả năng lao động từ 61% và có đủ 20 năm đóng BHXH bắt buộc được nghỉ hưu sớm tối đa 5 năm (từ 81%: tối đa 10 năm). Mỗi năm nghỉ trước tuổi giảm 2% tỷ lệ lương hưu; phần lẻ dưới 6 tháng không giảm, từ đủ 6 tháng giảm 1% (Điều 65, khoản 3 Điều 66 Luật BHXH 2024).', en: 'With a 61%+ loss of working capacity and 20 years of compulsory contributions you may retire up to 5 years early (81%+: up to 10). Each year early cuts the rate by 2%; under 6 odd months nothing, 6 months or more 1% (Arts. 65, 66(3)).' } }
    ]
  },
  {
    id: 'mortgage', section: 'finance', icon: '🏡',
    slug: { vi: 'tinh-tra-gop-mua-nha-my', en: 'mortgage-calculator' },
    title: { vi: 'Trả góp mua nhà (USD)', en: 'Mortgage Calculator' },
    seo: { vi: 'Tính trả góp mua nhà ở Mỹ – thuế, bảo hiểm, PMI, trả thêm', en: 'Mortgage Calculator – Taxes, Insurance, PMI & Extra Payments' },
    desc: { vi: 'Gồm thuế, bảo hiểm, trả thêm gốc.', en: 'Taxes, insurance, extra payments.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tính khoản trả hằng tháng cho khoản vay mua nhà tại Mỹ gồm gốc, lãi, thuế nhà đất, bảo hiểm, PMI; xem trả thêm gốc giúp rút ngắn bao nhiêu năm.', en: 'Estimate your monthly house payment with principal, interest, property tax, home insurance and PMI, and see how extra payments shorten the loan.' },
    faq: [
      { q: { vi: 'PITI là gì?', en: 'What is PITI?' }, a: { vi: 'Principal, Interest, Taxes, Insurance: gốc, lãi, thuế nhà đất và bảo hiểm nhà – tổng chi phí hằng tháng thực tế.', en: 'Principal, interest, taxes and insurance: your true monthly housing cost.' } },
      { q: { vi: 'Trả thêm gốc tiết kiệm bao nhiêu?', en: 'How much do extra payments save?' }, a: { vi: 'Mỗi đồng trả thêm giảm dư nợ, nên giảm lãi các tháng sau; công cụ cho thấy số lãi tiết kiệm và thời gian trả xong.', en: 'Each extra dollar cuts the balance and future interest; the tool shows the savings and payoff date.' } },
      { q: { vi: 'Khi nào phải đóng PMI?', en: 'When is PMI required?' }, a: { vi: 'Thường khi khoản vay thông thường có trả trước dưới 20% giá nhà; mức phí thực tế tùy người cho vay.', en: 'Usually on conventional loans with under 20% down; actual rates vary by lender.' } }
    ]
  },
  {
    id: 'fx', section: 'finance', icon: '💱',
    slug: { vi: 'ty-gia-doi-tien', en: 'usd-vnd-exchange-rate' },
    title: { vi: 'Tỷ giá & đổi tiền', en: 'USD to VND Rate' },
    seo: { vi: 'Tỷ giá USD hôm nay – đổi đô sang tiền Việt (Vietcombank)', en: 'USD to VND Exchange Rate Today – converter' },
    desc: { vi: 'USD, EUR, JPY sang VND.', en: 'USD, EUR, JPY to VND.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Đổi USD, EUR, JPY, KRW, ngoại tệ khác sang tiền Việt theo tỷ giá tham khảo Vietcombank cập nhật mỗi ngày, tách riêng giá mua tiền mặt và mua chuyển khoản.', en: 'Convert USD, EUR, JPY and other currencies to Vietnamese dong at daily Vietcombank reference rates, with separate cash and transfer buy rates.' },
    faq: [
      { q: { vi: 'Mua tiền mặt và mua chuyển khoản khác nhau thế nào?', en: 'Cash buy rate vs transfer buy rate?' }, a: { vi: 'Giá mua tiền mặt áp dụng khi bạn mang tiền giấy ngoại tệ tới bán; giá mua chuyển khoản áp dụng cho ngoại tệ trong tài khoản, ví dụ tiền từ nước ngoài chuyển về. Giá mua tiền mặt thường thấp hơn giá chuyển khoản, và một số ngoại tệ không có giá mua tiền mặt trong bảng. Công cụ hiện riêng hai số tiền để bạn so.', en: 'The cash rate applies when you sell foreign banknotes; the transfer rate applies to foreign currency in an account, such as money sent from abroad. The cash rate is usually lower than the transfer rate, and some currencies have no cash rate in the table. The converter shows both amounts.' } },
      { q: { vi: 'Tỷ giá ở đây lấy từ đâu?', en: 'Where do the rates come from?' }, a: { vi: 'Bảng tỷ giá tham khảo công khai của Vietcombank, tự lấy lại mỗi ngày (không theo thời gian thực); giờ cập nhật ghi ngay trên khung đổi tiền. Giá giao dịch thực tế tại ngân hàng có thể khác.', en: 'Vietcombank public reference rates, fetched once a day (not real-time); the update time is shown above the converter.' } },
      { q: { vi: 'Giá mua và giá bán khác nhau thế nào?', en: 'Buy vs sell?' }, a: { vi: 'Giá mua là giá ngân hàng mua ngoại tệ của bạn (bạn bán đô lấy tiền Việt); giá bán là giá ngân hàng bán ngoại tệ cho bạn.', en: 'Buy: the bank buys your foreign currency. Sell: the bank sells it to you.' } }
    ]
  },
  {
    id: 'vat', section: 'finance', icon: '🧾',
    slug: { vi: 'tinh-thue-vat', en: 'vat-calculator' },
    title: { vi: 'Tính thuế VAT', en: 'VAT Calculator' },
    seo: { vi: 'Tính thuế VAT online – cộng thuế, tính ngược giá chưa thuế', en: 'Vietnam VAT Calculator – add or remove VAT' },
    desc: { vi: 'Cộng thuế, tính ngược.', en: 'Add or remove VAT.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Cộng VAT vào giá hoặc tách giá chưa thuế từ tổng tiền. Thuế suất giảm còn 8% đến 31/12/2026 (NQ 204/2025/QH15), sau đó tự về 10% theo Luật Thuế GTGT.', en: 'Add VAT to a net price or extract it from a gross total. Vietnam’s reduced 8% rate runs to 31 Dec 2026 (Resolution 204/2025/QH15), then 10% applies again.' },
    faq: [
      { q: { vi: 'Thuế VAT năm 2026 là 8% hay 10%?', en: 'Is VAT 8% or 10% in 2026?' }, a: { vi: 'Phần lớn hàng hóa, dịch vụ chịu 10% được giảm còn 8% đến hết 31/12/2026 (Nghị quyết 204/2025/QH15). Viễn thông, tài chính – ngân hàng, chứng khoán và hàng trong phụ lục Nghị định 174/2025/NĐ-CP vẫn 10%.', en: 'Most 10% items are cut to 8% until 31 Dec 2026; some sectors stay at 10%.' } },
      { q: { vi: 'Hộ kinh doanh có cộng 8% hay 10% VAT vào giá bán không?', en: 'Do household businesses add 8% or 10% VAT to prices?' }, a: { vi: 'Không. Hộ, cá nhân kinh doanh nộp thuế GTGT theo tỷ lệ % trên doanh thu (1%, 2%, 3% hoặc 5% tùy nhóm ngành, điểm b khoản 2 Điều 12 Luật Thuế GTGT 48/2024/QH15), và chỉ khi doanh thu năm trên 1 tỷ đồng. Đến hết 31/12/2026, hàng hóa, dịch vụ thuộc diện giảm được giảm 20% mức tỷ lệ này khi xuất hóa đơn (Điều 1 khoản 2 điểm b NĐ 174/2025/NĐ-CP). Dùng công cụ Thuế hộ kinh doanh để tính.', en: 'No. Household and individual businesses pay VAT as a percentage of revenue (1%, 2%, 3% or 5% by sector; VAT Law 48/2024/QH15 Art. 12(2)(b)), and only when annual revenue exceeds VND 1 bn. Until 31 Dec 2026 qualifying invoiced sales get a 20% cut of that percentage (Decree 174/2025/ND-CP Art. 1(2)(b)). Use the household business tax calculator.' } },
      { q: { vi: 'Cách tính ngược giá chưa thuế?', en: 'How to remove VAT?' }, a: { vi: 'Giá chưa thuế = giá có thuế ÷ (1 + thuế suất). Ví dụ 1.080.000 đ với thuế 8%: 1.080.000 ÷ 1,08 = 1.000.000 đ.', en: 'Net = gross ÷ (1 + rate).' } }
    ]
  },
  {
    id: 'severance', section: 'finance', icon: '📤',
    slug: { vi: 'tinh-tro-cap-thoi-viec', en: 'severance-pay-calculator-vietnam' },
    title: { vi: 'Trợ cấp thôi việc, thất nghiệp', en: 'Severance & Unemployment Benefit' },
    seo: { vi: 'Tính trợ cấp thôi việc, thất nghiệp 2026', en: 'Vietnam Severance & Unemployment Benefit Calculator 2026' },
    desc: { vi: 'Thôi việc, mất việc, BHTN.', en: 'Severance, job loss, UI.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Trợ cấp thôi việc mỗi năm làm việc được nửa tháng lương (Điều 46 BLLĐ 2019), trừ thời gian đã đóng BHTN; kèm ước tính trợ cấp thất nghiệp.', en: 'Severance pays half a month’s salary per year worked (Labour Code 2019, Art. 46), excluding unemployment-insured time; also estimates unemployment benefit.' },
    faq: [
      { q: { vi: 'Làm 5 năm 3 tháng, lương 10 triệu, chưa từng đóng BHTN được trợ cấp thôi việc bao nhiêu?', en: '5 years 3 months, salary 10M, never paid UI: how much severance?' }, a: { vi: '3 tháng lẻ được tính nửa năm nên thời gian tính là 5,5 năm (khoản 3 Điều 8 NĐ 145/2020/NĐ-CP). Mỗi năm được nửa tháng lương (Điều 46 Bộ luật Lao động 2019): 5,5 × 5.000.000 = 27.500.000 đ.', en: 'The 3 odd months count as half a year, so 5.5 years × 5,000,000 = 27,500,000 VND (Labor Code 2019 Art. 46; Decree 145/2020 Art. 8).' } },
      { q: { vi: 'Lương 10 triệu, đóng BHTN 48 tháng thì trợ cấp thất nghiệp bao nhiêu?', en: 'Salary 10M, 48 months of UI: how much unemployment benefit?' }, a: { vi: 'Mức hằng tháng = 60% × 10.000.000 = 6.000.000 đ (không vượt 5 lần lương tối thiểu vùng). 36 tháng đầu được 3 tháng, 12 tháng tiếp theo thêm 1 tháng: tổng 4 tháng, tức 24.000.000 đ (Điều 39 Luật Việc làm 74/2025/QH15).', en: '60% × 10M = 6M/month for 4 months (3 for the first 36 months + 1 for the next 12) = 24M VND (Employment Law 74/2025/QH15 Art. 39).' } },
      { q: { vi: 'Đã đóng BHTN cả quá trình có được trợ cấp thôi việc không?', en: 'If I paid UI the whole time, do I get severance?' }, a: { vi: 'Không. Thời gian đã đóng BHTN bị trừ khỏi thời gian tính trợ cấp thôi việc (Điều 46 Bộ luật Lao động 2019); thay vào đó bạn xét hưởng trợ cấp thất nghiệp nếu đủ 12 tháng đóng trong 24 tháng trước khi nghỉ.', en: 'No. UI-insured time is excluded (Labor Code Art. 46); you claim unemployment benefit instead if eligible.' } },
      { q: { vi: "Bị sa thải hoặc tự ý bỏ việc có được trợ cấp thôi việc không?", en: "Do I get severance if I am dismissed or walk out?" }, a: { vi: "Không. Trợ cấp thôi việc chỉ trả khi hợp đồng chấm dứt theo các trường hợp nêu tại khoản 1 Điều 46 Bộ luật Lao động 2019, như hết hạn hợp đồng, hai bên thỏa thuận chấm dứt, đơn phương chấm dứt đúng luật. Bị kỷ luật sa thải không thuộc các trường hợp này; người lao động đơn phương chấm dứt hợp đồng trái pháp luật cũng không được trợ cấp thôi việc (khoản 1 Điều 40).", en: "No. Severance is paid only when the contract ends in the cases listed in Labour Code 2019 Art. 46(1), such as expiry, mutual agreement or lawful unilateral termination. Disciplinary dismissal is not among them, and an employee who ends the contract unlawfully gets no severance either (Art. 40(1))." } },
      { q: { vi: "Nghỉ việc bao lâu thì phải nộp hồ sơ hưởng trợ cấp thất nghiệp?", en: "How soon must I apply for unemployment benefit after leaving?" }, a: { vi: "Trong 3 tháng kể từ ngày chấm dứt hợp đồng lao động (điểm c khoản 1 Điều 38 Luật Việc làm 74/2025/QH15). Điều kiện chính: đã đóng bảo hiểm thất nghiệp từ đủ 12 tháng trong 24 tháng trước khi nghỉ, và không phải trường hợp đơn phương chấm dứt hợp đồng trái pháp luật hoặc nghỉ khi đủ điều kiện hưởng lương hưu.", en: "Within 3 months of the end of the labour contract (Employment Law 74/2025/QH15 Art. 38(1)(c)). Main conditions: at least 12 months of unemployment-insurance contributions in the 24 months before leaving, and the contract was not ended unlawfully by you or on reaching pension eligibility." } }
    ]
  },
  {
    id: 'hkd', section: 'finance', icon: '🏪',
    slug: { vi: 'tinh-thue-ho-kinh-doanh', en: 'vietnam-household-business-tax' },
    title: { vi: 'Thuế hộ kinh doanh', en: 'Household Business Tax' },
    seo: { vi: 'Tính thuế hộ kinh doanh 2026 – bỏ thuế khoán, ngưỡng 1 tỷ', en: 'Vietnam Household Business Tax Calculator 2026' },
    desc: { vi: 'GTGT, TNCN theo doanh thu.', en: 'VAT & PIT by revenue.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Từ 2026 bỏ thuế khoán, doanh thu đến 1 tỷ/năm không chịu thuế; năm 2026, 2027 giảm 30% thuế TNCN nếu doanh thu không quá 10 tỷ. Tính GTGT, TNCN phải nộp.', en: 'From 2026 presumptive tax ends, revenue up to VND 1 bn a year is tax-free and 2026–27 PIT is cut by 30% for revenue up to 10 bn. Estimate VAT and PIT due.' },
    faq: [
      { q: { vi: 'Thuế hộ kinh doanh 2026 bao nhiêu phần trăm?', en: 'What are the household business tax rates in 2026?' }, a: { vi: 'Tùy nhóm ngành: bán hàng hóa (tạp hóa, bán lẻ, bán online) GTGT 1% + TNCN 0,5%; dịch vụ ăn uống, sản xuất, vận tải GTGT 3% + TNCN 1,5%; dịch vụ như cắt tóc, lưu trú, sửa đồ gia dụng GTGT 5% + TNCN 2%; cho thuê nhà GTGT 5% + TNCN 5%. GTGT tính trên toàn bộ doanh thu, TNCN tính trên phần doanh thu vượt 1 tỷ đồng (điểm b khoản 2 Điều 12 Luật Thuế GTGT 48/2024/QH15 và Phụ lục I Thông tư 69/2025/TT-BTC; khoản 3, 4 Điều 7 Luật Thuế TNCN 109/2025/QH15).', en: 'By sector: selling goods 1% VAT + 0.5% PIT; food and drink services, manufacturing, transport 3% + 1.5%; services such as hairdressing, accommodation, household repairs 5% + 2%; property leasing 5% + 5%. VAT applies to all revenue, PIT to revenue above VND 1 bn (VAT Law 48/2024/QH15 Art. 12(2)(b), Circular 69/2025/TT-BTC Annex I; PIT Law 109/2025/QH15 Art. 7).' } },
      { q: { vi: 'Quán ăn, quán cà phê doanh thu 2 tỷ/năm nộp thuế bao nhiêu?', en: 'A restaurant or café with 2 billion revenue: how much tax?' }, a: { vi: 'Dịch vụ ăn uống thuộc nhóm GTGT 3%, TNCN 1,5% (Phụ lục I Thông tư 69/2025/TT-BTC, mục 3 điểm đ). GTGT = 2 tỷ × 3% = 60.000.000 đ; TNCN = (2 tỷ − 1 tỷ) × 1,5% = 15.000.000 đ, năm 2026 giảm 30% còn 10.500.000 đ; tổng 70.500.000 đ. Nếu hàng hóa, dịch vụ thuộc diện giảm 20% tỷ lệ GTGT và có xuất hóa đơn (NĐ 174/2025/NĐ-CP, đến hết 31/12/2026) thì GTGT là 48.000.000 đ, tổng 58.500.000 đ.', en: 'Food and beverage services are in the 3% VAT / 1.5% PIT group (Circular 69/2025/TT-BTC Annex I, item 3đ). VAT = 2 bn × 3% = 60,000,000 VND; PIT = (2 bn − 1 bn) × 1.5% = 15,000,000 VND, cut by 30% in 2026 to 10,500,000 VND; total 70,500,000 VND. With the 20% VAT-rate cut for qualifying invoiced sales (Decree 174/2025/ND-CP, until 31 Dec 2026) VAT is 48,000,000 VND and the total 58,500,000 VND.' } },
      { q: { vi: 'Hộ kinh doanh doanh thu trên 1 tỷ phải làm những gì?', en: 'What must a household with revenue above 1 billion do?' }, a: { vi: 'Dùng hóa đơn điện tử có mã của cơ quan thuế hoặc hóa đơn khởi tạo từ máy tính tiền (khoản 5 Điều 8 NĐ 68/2026/NĐ-CP, sửa bởi NĐ 141/2026/NĐ-CP); khai và nộp thuế GTGT, TNCN theo quý bằng tờ khai 01/CNKD, hạn là ngày cuối cùng của tháng đầu quý sau (Điều 8, Điều 10 NĐ 68/2026/NĐ-CP; Thông tư 18/2026/TT-BTC); nộp kèm Mẫu số 01 NĐ 398/2026/NĐ-CP để được giảm 30% thuế TNCN. Doanh thu từ 1 tỷ trở xuống chỉ cần thông báo doanh thu chậm nhất 31/01 năm sau.', en: 'Use tax-authority-coded e-invoices or cash-register e-invoices (Decree 68/2026/ND-CP Art. 8(5) as amended by Decree 141/2026/ND-CP); file and pay VAT and PIT quarterly on Form 01/CNKD by the last day of the first month of the next quarter (Decree 68/2026/ND-CP Arts. 8, 10; Circular 18/2026/TT-BTC); attach Form 01 of Decree 398/2026/ND-CP to get the 30% PIT cut. With revenue up to 1 bn you only report revenue by 31 January of the following year.' } },
      { q: { vi: 'Doanh thu dưới 1 tỷ có phải nộp thuế không?', en: 'Revenue under 1 billion: do I pay tax?' }, a: { vi: 'Không. Từ 01/01/2026, hộ kinh doanh có doanh thu năm từ 1 tỷ đồng trở xuống không phải nộp thuế GTGT và thuế TNCN (Điều 7 Luật Thuế TNCN 109/2025/QH15, ngưỡng nâng lên 1 tỷ theo NĐ 141/2026/NĐ-CP).', en: 'No. From 01/01/2026, households with annual revenue up to 1 billion VND pay no VAT and no PIT (PIT Law 109/2025/QH15 Art. 7; threshold raised to 1 bn by Decree 141/2026/ND-CP).' } },
      { q: { vi: 'Bán hàng hóa doanh thu 2 tỷ/năm thì nộp thuế bao nhiêu?', en: 'Selling goods with 2 billion revenue: how much tax?' }, a: { vi: 'GTGT = 2 tỷ × 1% = 20.000.000 đ. TNCN theo tỷ lệ = (2 tỷ − 1 tỷ) × 0,5% = 5.000.000 đ; năm 2026 và 2027 được giảm 30% (NQ 43/2026/QH16, NĐ 398/2026/NĐ-CP) nên còn 3.500.000 đ. Tổng khoảng 23.500.000 đ/năm. Doanh thu 1–3 tỷ có thể chọn tính TNCN theo thu nhập (doanh thu − chi phí) × 15% nếu có lợi hơn.', en: 'VAT = 2 bn × 1% = 20,000,000 VND. PIT = (2 bn − 1 bn) × 0.5% = 5,000,000 VND, cut by 30% for 2026 and 2027 (Res. 43/2026/QH16, Decree 398/2026/ND-CP) to 3,500,000 VND. Total about 23.5M/year. With revenue 1–3 bn you may instead choose (revenue − expenses) × 15% for PIT.' } },
      { q: { vi: 'Hộ kinh doanh có được giảm 30% thuế TNCN không?', en: 'Do households get the 30% PIT cut?' }, a: { vi: 'Có, nếu doanh thu năm không quá 10 tỷ đồng: giảm 30% số thuế TNCN phải nộp của năm 2026 và 2027, áp dụng cho cả phương pháp tỷ lệ và phương pháp thu nhập, kể cả cho thuê bất động sản (Điều 1 NQ 43/2026/QH16; Điều 2 NĐ 398/2026/NĐ-CP). Với hộ kinh doanh, NQ 43/2026/QH16 chỉ giảm thuế TNCN, không giảm thuế GTGT. Kê khai theo Mẫu số 01; quý đã khai mà chưa kê khai số được giảm thì khai điều chỉnh, bổ sung hồ sơ đã khai hoặc xác định số được giảm khi quyết toán thuế năm (Điều 2 khoản 4 điểm d NĐ 398/2026/NĐ-CP). Nếu cả năm vượt 10 tỷ phải nộp lại số đã giảm (Mẫu số 03).', en: 'Yes, if annual revenue is up to 10 bn VND: PIT payable for 2026 and 2027 is cut by 30% under either method, including property leasing (Res. 43/2026/QH16 Art. 1; Decree 398/2026/ND-CP Art. 2). For households, Res. 43/2026/QH16 cuts PIT only, not VAT. If revenue for the year exceeds 10 bn, the cut must be repaid (Form 03).' } },
      { q: { vi: 'Hộ kinh doanh còn phải nộp lệ phí môn bài không?', en: 'Do households still pay the business licence fee?' }, a: { vi: 'Không. Điều 10 Nghị quyết 198/2025/QH15 bỏ thuế khoán và bỏ lệ phí môn bài đối với hộ, cá nhân kinh doanh từ 01/01/2026.', en: 'No. Resolution 198/2025/QH15 Art. 10 abolished presumptive tax and the licence fee from 01/01/2026.' } }
    ]
  },
  {
    id: 'truocba', section: 'finance', icon: '🛵',
    slug: { vi: 'tinh-le-phi-truoc-ba', en: 'vietnam-vehicle-registration-fee' },
    title: { vi: 'Phí trước bạ xe', en: 'Vehicle Registration Fee' },
    seo: { vi: 'Tính lệ phí trước bạ xe máy, ô tô 2026 – phí biển số', en: 'Vietnam Vehicle Registration Fee 2026' },
    desc: { vi: 'Trước bạ + biển số xe.', en: 'Registration tax + plates.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Lệ phí trước bạ xe máy lần đầu 2%, ô tô con 10% (tỉnh được nâng tối đa 15%), ô tô điện 0% đến 28/02/2027; cộng phí đăng ký, cấp biển số theo khu vực.', en: 'Registration tax: motorbikes 2% first time, cars up to 9 seats 10% (provinces may raise to 15%), battery EVs 0% until 28 Feb 2027, plus plate fees by area.' },
    faq: [
      { q: { vi: 'Xe máy năm 2026 nộp lệ phí trước bạ bao nhiêu %?', en: 'What is the 2026 registration tax rate for motorbikes?' }, a: { vi: 'Đăng ký lần đầu 2%, lần 2 trở đi 1%, áp dụng toàn quốc (NĐ 175/2025/NĐ-CP sửa Điều 8 NĐ 10/2022/NĐ-CP). Ví dụ xe giá tính lệ phí 40 triệu, chủ xe ở tỉnh (khu vực II): trước bạ 800.000 đ + phí đăng ký, cấp biển số 105.000 đ (TT 155/2025/TT-BTC, từ 01/01/2026) = 905.000 đ; ở Hà Nội, TP.HCM phí biển số là 1.400.000 đ, tổng 2.200.000 đ.', en: '2% for first registration, 1% thereafter, nationwide (Decree 175/2025/ND-CP amending Decree 10/2022). Example: a 40M VND bike, owner outside Hanoi/HCMC: 800,000 tax + 105,000 plate fee (Circular 155/2025/TT-BTC, from 01/01/2026) = 905,000 VND; in Hanoi/HCMC the plate fee is 1,400,000, total 2,200,000 VND.' } },
      { q: { vi: 'Ô tô dưới 9 chỗ nộp trước bạ bao nhiêu %?', en: 'What is the rate for cars up to 9 seats?' }, a: { vi: 'Lần đầu 10%, HĐND tỉnh được tăng tối đa 50% (tức tối đa 15%); Hải Phòng áp dụng 12% (NQ 14/2026/NQ-HĐND); tỉnh khác: xem nghị quyết HĐND tỉnh. Lần 2 trở đi 2%. Phí đăng ký, cấp biển số lần đầu cho ô tô ≤ 9 chỗ là 14.000.000 đ ở Hà Nội, TP.HCM và 140.000 đ ở tỉnh khác (TT 155/2025/TT-BTC).', en: '10% for first registration; provinces may raise it by up to 50% (max 15%). Hai Phong applies 12% (Res. 14/2026/NQ-HĐND); other provinces: see the provincial HĐND resolution. Re-registration: 2%. The first plate fee for cars ≤ 9 seats is 14,000,000 VND in Hanoi/HCMC and 140,000 VND elsewhere (Circular 155/2025/TT-BTC).' } },
      // Điều 1 khoản 1 điểm b, c, d TT 117/2026/TT-BTC; hiệu lực 15/8/2026 đến hết 28/02/2027 (Điều 2 khoản 1) – gỡ sau 28/02/2027.
      { q: { vi: 'Mua xe cũ có được giảm lệ phí trước bạ không?', en: 'Is there a cut on registration tax for used vehicles?' }, a: { vi: 'Từ 15/8/2026 đến hết 28/02/2027, lệ phí trước bạ lần 2 trở đi được giảm 100% với xe mô tô và 50% với ô tô chở người từ 9 chỗ trở xuống, tối đa 5 lần mức lương cơ sở. Điều kiện: người mua dùng tài khoản định danh điện tử mức 2 để khai, nộp hồ sơ lệ phí trước bạ trực tuyến; người bán đã tích hợp trên VNeID giấy tờ cơ bản, mã số thuế cá nhân và thông tin đăng ký xe; mỗi người được giảm 1 lần cho mỗi loại tài sản trong 1 năm (Điều 1 khoản 1 TT 117/2026/TT-BTC).', en: 'From 15/8/2026 to 28/02/2027, registration tax on the second and later registration is cut by 100% for motorbikes and 50% for passenger cars up to 9 seats, capped at 5× the base salary. Conditions: the buyer files and pays the registration-tax return online with a level-2 VNeID account; the seller has linked the basic documents, personal tax code and vehicle registration in VNeID; once per asset type per person per year (Circular 117/2026/TT-BTC Art. 1(1)).' } },
      { q: { vi: 'Ô tô điện có được miễn lệ phí trước bạ không?', en: 'Are electric cars exempt?' }, a: { vi: 'Ô tô điện chạy pin đăng ký lần đầu được áp mức 0% đến hết 28/02/2027 (NĐ 51/2025/NĐ-CP). Sau 28/02/2027 cần kiểm tra văn bản mới nhất về ưu đãi ô tô điện. Vẫn phải nộp phí đăng ký, cấp biển số.', en: 'Battery EVs pay 0% on first registration until 28/02/2027 (Decree 51/2025/ND-CP). After that date, check the latest regulation on EV incentives. Plate fees still apply.' } }
    ]
  },
  {
    id: 'retireage', section: 'finance', icon: '👴',
    slug: { vi: 'tinh-tuoi-nghi-huu', en: 'vietnam-retirement-age-calculator' },
    title: { vi: 'Tuổi nghỉ hưu', en: 'Retirement Age' },
    seo: { vi: 'Tính tuổi nghỉ hưu theo năm sinh – nam, nữ (NĐ 135)', en: 'Vietnam Retirement Age Calculator' },
    desc: { vi: 'Khi nào nghỉ hưu?', en: 'When do you retire?' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Nhập năm, tháng sinh để biết tuổi nghỉ hưu và thời điểm hưởng lương hưu: nam tăng dần tới 62 tuổi (2028), nữ tới 60 tuổi (2035) theo NĐ 135/2020/NĐ-CP.', en: 'Enter your birth month and year to find your retirement age and pension start date: men rise to 62 by 2028, women to 60 by 2035 under Decree 135/2020.' },
    faq: [
      { q: { vi: 'Tuổi nghỉ hưu năm 2026 là bao nhiêu?', en: 'What is the retirement age in 2026?' }, a: { vi: 'Trong điều kiện lao động bình thường, năm 2026 tuổi nghỉ hưu của nam là 61 tuổi 6 tháng, của nữ là 57 tuổi (Điều 169 BLLĐ 2019, Phụ lục I NĐ 135/2020/NĐ-CP). Mỗi năm sau đó tăng nam 3 tháng (đến 62 tuổi năm 2028), nữ 4 tháng (đến 60 tuổi năm 2035).', en: 'Under normal conditions, in 2026 it is 61 years 6 months for men and 57 years for women (Labour Code 2019 Art. 169, Decree 135/2020 Appendix I). It then rises 3 months/year for men (to 62 in 2028) and 4 months/year for women (to 60 in 2035).' } },
      { q: { vi: 'Nam sinh năm 1970 nghỉ hưu năm nào?', en: 'When does a man born in 1970 retire?' }, a: { vi: 'Nam sinh năm 1970 nghỉ hưu khi đủ 62 tuổi, tức năm 2032 (ví dụ sinh tháng 6/1970: nghỉ hưu 30/06/2032, hưởng lương hưu từ 01/07/2032), nếu đủ 15 năm đóng BHXH.', en: 'A man born in 1970 retires at 62, i.e. in 2032 (e.g. born 6/1970: retires 30/06/2032, pension from 01/07/2032), provided he has 15 years of contributions.' } },
      { q: { vi: 'Nghỉ hưu sớm được bao nhiêu tuổi?', en: 'How early can you retire?' }, a: { vi: 'Tối đa 5 tuổi thấp hơn tuổi nghỉ hưu bình thường nếu có đủ 15 năm làm nghề nặng nhọc, độc hại, nguy hiểm hoặc ở vùng đặc biệt khó khăn, hoặc suy giảm khả năng lao động từ 61% (Điều 169 k3 BLLĐ, Điều 5 NĐ 135/2020/NĐ-CP). Ví dụ năm 2026: nam 56 tuổi 6 tháng, nữ 52 tuổi.', en: 'Up to 5 years below the normal age with 15+ years in arduous, hazardous or dangerous jobs or extremely difficult areas, or work capacity reduced by 61%+ (Labour Code Art. 169(3), Decree 135/2020 Art. 5). In 2026: men 56y6m, women 52.' } }
    ]
  },
  {
    id: 'overtime', section: 'finance', icon: '⏱️',
    slug: { vi: 'tinh-luong-lam-them-gio', en: 'vietnam-overtime-pay-calculator' },
    title: { vi: 'Tính lương tăng ca', en: 'Overtime Pay' },
    seo: { vi: 'Tính lương làm thêm giờ, tăng ca 2026 – 150%, 200%, 300%', en: 'Vietnam Overtime Pay Calculator 2026' },
    desc: { vi: 'Tăng ca ngày thường, cuối tuần, lễ, ban đêm.', en: 'Weekday, rest day, holiday, night OT.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib/overtime.js.
    meta: { vi: 'Tính tiền tăng ca theo Điều 98 BLLĐ 2019: ngày thường 150%, ngày nghỉ 200%, lễ Tết 300%, ban đêm 200–390%; cảnh báo vượt giới hạn 40 giờ/tháng.', en: 'Calculate overtime pay under Vietnam Labour Code Art. 98: 150% weekdays, 200% rest days, 300% holidays, 200–390% at night, with the 40-hour monthly cap.' },
    faq: [
      { q: { vi: 'Lương 10 triệu tăng ca 10 giờ ngày thường được bao nhiêu?', en: 'Wage 10M VND, 10 weekday OT hours: how much?' }, a: { vi: 'Với 26 ngày công, 8 giờ/ngày: lương giờ = 10.000.000 ÷ 26 ÷ 8 ≈ 48.077 đ. Tiền tăng ca = 48.077 × 150% × 10 ≈ 721.154 đ (mức tối thiểu theo Điều 98 BLLĐ 2019).', en: 'With 26 workdays of 8 hours: hourly = 10,000,000 ÷ 26 ÷ 8 ≈ 48,077 VND. OT = 48,077 × 150% × 10 ≈ 721,154 VND (legal minimum, Labour Code Art. 98).' } },
      { q: { vi: 'Tăng ca ban đêm được tính bao nhiêu phần trăm?', en: 'What is the night overtime rate?' }, a: { vi: 'Theo Điều 57 NĐ 145/2020/NĐ-CP: ngày thường 200% (210% nếu trong ngày đã làm thêm ban ngày), ngày nghỉ hằng tuần 270%, ngày lễ, Tết 390%. Ban đêm tính từ 22 giờ đến 6 giờ sáng.', en: 'Per Decree 145/2020 Art. 57: 200% on weekdays (210% after daytime OT), 270% on weekly rest days, 390% on holidays. Night is 22:00–06:00.' } },
      { q: { vi: 'Một tháng được làm thêm tối đa bao nhiêu giờ?', en: 'What is the monthly overtime limit?' }, a: { vi: 'Không quá 40 giờ/tháng và 200 giờ/năm; một số ngành, nghề được tới 300 giờ/năm (Điều 107 BLLĐ 2019). Mức 60 giờ/tháng của Nghị quyết 17/2022/UBTVQH15 chỉ áp dụng đến hết năm 2022.', en: 'Up to 40 hours/month and 200 hours/year; some sectors up to 300/year (Art. 107). The 60-hour monthly cap of Resolution 17/2022 applied only through 2022.' } },
      { q: { vi: 'Tiền tăng ca có bị tính thuế TNCN không?', en: 'Is overtime pay subject to income tax?' }, a: { vi: 'Từ kỳ tính thuế 2026, toàn bộ tiền làm thêm giờ, làm việc ban đêm đúng điều kiện và giới hạn của pháp luật lao động được miễn thuế TNCN (khoản 8 Điều 4 Luật Thuế TNCN 109/2025/QH15, Điều 26 NĐ 253/2026/NĐ-CP). Tiền trả cho số giờ vượt 40 giờ/tháng hoặc 200 (300) giờ/năm phải tính thuế.', en: 'From tax period 2026, all overtime and night-work pay within the Labour Code conditions and limits is PIT-exempt (PIT Law 109/2025/QH15 Art. 4(8); Decree 253/2026/ND-CP Art. 26). Pay for hours over 40/month or 200 (300)/year is taxable.' } }
    ]
  },
  {
    id: 'water', section: 'life', icon: '💧',
    slug: { vi: 'tinh-tien-nuoc', en: 'vietnam-water-bill-calculator' },
    title: { vi: 'Tính tiền nước', en: 'Water Bill' },
    seo: { vi: 'Tính tiền nước sinh hoạt 2026 – Hà Nội, TP.HCM, Hải Phòng', en: 'Vietnam Water Bill Calculator 2026' },
    desc: { vi: 'Giá nước bậc thang, VAT, phí.', en: 'Tiered water price, VAT, fees.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tính tiền nước theo giá bậc thang của Hà Nội, TP.HCM, Hải Phòng, cộng VAT nước sạch 5%, phí bảo vệ môi trường 10% và phí thoát nước nơi có áp dụng.', en: 'Work out a water bill on the tiered tariffs of Hanoi, Ho Chi Minh City and Hai Phong, with 5% VAT, a 10% wastewater fee and drainage charges.' },
    faq: [
      { q: { vi: 'Hà Nội dùng 15 m³ nước thì trả bao nhiêu tiền?', en: 'How much is 15 m³ of water in Hanoi?' }, a: { vi: 'Theo QĐ 3541/QĐ-UBND: 10 m³ × 8.500 + 5 m³ × 9.900 = 134.500 đ (chưa VAT); VAT 5% = 6.725 đ; phí BVMT nước thải 10% = 13.450 đ. Tổng 154.675 đ.', en: 'Per Decision 3541/QĐ-UBND: 10 m³ × 8,500 + 5 m³ × 9,900 = 134,500 VND (excl. VAT); VAT 5% = 6,725; wastewater fee 10% = 13,450. Total 154,675 VND.' } },
      { q: { vi: 'TP.HCM hộ 4 người dùng 20 m³ thì tiền nước bao nhiêu?', en: 'HCMC, 4-person household using 20 m³: how much?' }, a: { vi: 'Định mức bậc 1 = 4 người × 4 m³ = 16 m³; bậc 2 đến 24 m³. Tiền nước: 16 × 6.700 + 4 × 12.900 = 158.800 đ; VAT 5% = 7.940 đ; giá thoát nước 30% = 47.640 đ, VAT 8% = 3.811 đ. Tổng khoảng 218.191 đ (năm 2026).', en: 'Tier 1 = 4 people × 4 m³ = 16 m³; tier 2 up to 24 m³. Water: 16 × 6,700 + 4 × 12,900 = 158,800 VND; VAT 5% = 7,940; drainage 30% = 47,640, VAT 8% = 3,811. Total about 218,191 VND (2026).' } },
      { q: { vi: 'Tiền nước phải chịu những khoản thuế, phí nào?', en: 'Which taxes and fees apply to water bills?' }, a: { vi: 'VAT 5% trên tiền nước (Luật Thuế GTGT 48/2024/QH15) và phí BVMT đối với nước thải 10% giá nước chưa VAT (NĐ 346/2025/NĐ-CP). Ở TP.HCM thay phí BVMT bằng giá dịch vụ thoát nước 30% tiền nước, chịu VAT 8% đến hết 2026.', en: 'VAT 5% on water (VAT Law 48/2024/QH15) and a wastewater fee of 10% of the pre-VAT price (Decree 346/2025/ND-CP). HCMC instead charges a drainage service of 30% of the water charge, with 8% VAT through 2026.' } }
    ]
  },
  {
    id: 'diemtb', section: 'life', icon: '📚',
    slug: { vi: 'tinh-diem-trung-binh-mon', en: 'vietnam-school-grade-average' },
    title: { vi: 'Điểm trung bình môn', en: 'School Grade Average' },
    seo: { vi: 'Tính điểm trung bình môn, cả năm, xếp loại học lực (TT 22)', en: 'Vietnam School Grade Average & Rating (Circular 22)' },
    desc: { vi: 'Học kỳ, cả năm, học lực.', en: 'Semester, year, overall grade.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tính điểm trung bình môn học kỳ, cả năm, điểm cuối kỳ cần đạt, mức Tốt, Khá, Đạt, danh hiệu Học sinh Giỏi và điều kiện lên lớp theo Thông tư 22/2021.', en: 'Subject averages per semester and year, the final exam score you need, the rating, year-end titles and promotion rules under Vietnam\'s Circular 22/2021.' },
    faq: [
      { q: { vi: 'Công thức tính điểm trung bình môn học kỳ là gì?', en: 'How is the semester subject average calculated?' }, a: { vi: 'ĐTBmhk = (tổng điểm đánh giá thường xuyên + 2 × điểm giữa kỳ + 3 × điểm cuối kỳ) / (số điểm thường xuyên + 5), làm tròn 1 chữ số thập phân (Điều 9, Điều 5 TT 22/2021/TT-BGDĐT). Ví dụ thường xuyên 8, 7, 9; giữa kỳ 7,5; cuối kỳ 8: (24 + 15 + 24) / 8 = 7,875 → 7,9.', en: 'Semester average = (sum of regular scores + 2 × mid-term + 3 × final) / (number of regular scores + 5), rounded to 1 decimal (Art. 9, 5 of Circular 22/2021). Example: regular 8, 7, 9; mid 7.5; final 8: (24 + 15 + 24) / 8 = 7.875 → 7.9.' } },
      { q: { vi: 'Điểm trung bình môn cả năm tính thế nào?', en: 'How is the full-year average calculated?' }, a: { vi: 'ĐTBmcn = (ĐTB học kỳ I + 2 × ĐTB học kỳ II) / 3, làm tròn 1 chữ số thập phân. Ví dụ HK I 6,5, HK II 7,0: (6,5 + 14,0) / 3 = 6,83 → 6,8.', en: 'Year average = (Semester I + 2 × Semester II) / 3, rounded to 1 decimal. Example: 6.5 and 7.0 give 20.5 / 3 = 6.83 → 6.8.' } },
      { q: { vi: 'Điều kiện học lực (kết quả học tập) mức Tốt là gì?', en: 'What is required for the Excellent level?' }, a: { vi: 'Theo khoản 2 Điều 9 TT 22/2021/TT-BGDĐT: tất cả môn đánh giá bằng nhận xét đạt mức Đạt; tất cả môn tính điểm có ĐTB từ 6,5 trở lên, trong đó ít nhất 6 môn từ 8,0 trở lên. Không còn điều kiện riêng với Toán hoặc Ngữ văn.', en: 'Per Art. 9(2) of Circular 22/2021: all comment-graded subjects Achieved; every scored subject averages at least 6.5, with at least 6 subjects at 8.0 or above. There is no special Maths/Literature condition.' } },
      { q: { vi: 'Cần bao nhiêu điểm cuối kỳ để điểm trung bình môn đạt 8,0?', en: 'What final exam score do I need for an 8.0 average?' }, a: { vi: 'Tùy điểm thường xuyên và giữa kỳ. Ví dụ thường xuyên 8, 7, 9 và giữa kỳ 7,5: cần cuối kỳ từ 8,2 vì (24 + 15 + 3 × 8,2) / 8 = 7,95, làm tròn thành 8,0. Chọn mục "Cần bao nhiêu?" để tính với điểm của bạn, kể cả điểm học kỳ II cần đạt để cả năm đủ mục tiêu.', en: 'It depends on your regular and mid-term scores. Example: regular 8, 7, 9 and mid-term 7.5 need at least 8.2 on the final, since (24 + 15 + 3 × 8.2) / 8 = 7.95, which rounds to 8.0. Use the "What do I need?" mode with your own scores.' } },
      { q: { vi: 'Học sinh Giỏi, Học sinh Xuất sắc cần điều kiện gì?', en: 'What do the year-end titles require?' }, a: { vi: 'Theo khoản 1 Điều 15 TT 22/2021/TT-BGDĐT (áp dụng cho THCS và THPT): Học sinh Giỏi khi kết quả rèn luyện cả năm mức Tốt và kết quả học tập cả năm mức Tốt. Học sinh Xuất sắc cần thêm ít nhất 6 môn tính điểm có điểm trung bình cả năm từ 9,0 trở lên. Thông tư chỉ quy định hai danh hiệu này.', en: 'Per Art. 15(1) of Circular 22/2021 (lower and upper secondary): "Học sinh Giỏi" requires both conduct and learning results at the top level for the year; "Học sinh Xuất sắc" additionally needs at least 6 scored subjects with a year average of 9.0 or above.' } },
      { q: { vi: 'Học lực Chưa đạt có được lên lớp không?', en: 'Can a student rated Not achieved move up a grade?' }, a: { vi: 'Muốn lên lớp, rèn luyện và học tập cả năm đều phải từ mức Đạt và nghỉ không quá 45 buổi (Điều 12 TT 22/2021). Nếu học tập Chưa đạt nhưng rèn luyện từ Đạt, học sinh được kiểm tra, đánh giá lại trong kỳ nghỉ hè các môn có điểm trung bình cả năm dưới 5,0 và môn nhận xét Chưa đạt; kết quả đánh giá lại thay cho kết quả cả năm của môn đó để xét lên lớp (Điều 14, theo Thông tư 89/2026/TT-BGDĐT có hiệu lực từ 01/12/2026).', en: 'Promotion requires conduct and learning both at Achieved or above and no more than 45 sessions absent (Art. 12, Circular 22/2021). A student whose learning is Not achieved but whose conduct is Achieved or above is re-assessed in the summer in subjects averaging below 5.0 and comment-graded subjects rated Not achieved; the new result replaces the year result for that subject (Art. 14 as replaced by Circular 89/2026, in force from 01/12/2026).' } }
    ]
  },
  {
    id: 'pitannual', section: 'finance', icon: '🧮',
    slug: { vi: 'quyet-toan-thue-tncn', en: 'vietnam-pit-annual-finalization' },
    title: { vi: 'Quyết toán thuế TNCN', en: 'PIT Annual Finalization' },
    seo: { vi: 'Quyết toán thuế TNCN 2026 & thuế thưởng Tết', en: 'Vietnam PIT Finalization 2026 & Tết Bonus Tax' },
    desc: { vi: 'Hoàn thuế, thuế thưởng Tết.', en: 'Refunds, bonus tax.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tính thuế TNCN cả năm 2026 với biểu 5 bậc, giảm trừ 15,5 triệu/tháng để biết được hoàn hay phải nộp thêm khi quyết toán và thuế trên thưởng Tết.', en: 'Estimate 2026 full-year income tax on 5 brackets with the VND 15.5m monthly deduction: refund or extra tax due at finalization, plus tax on a Tết bonus.' },
    faq: [
      { q: { vi: 'Thưởng Tết, lương tháng 13 có tính thuế TNCN không?', en: 'Is the Tết bonus / 13th-month pay taxable?' }, a: { vi: 'Có. Thưởng Tết là thu nhập từ tiền lương, tiền công, được cộng vào thu nhập của tháng chi trả để tạm khấu trừ thuế theo biểu lũy tiến; số thuế chính xác được xác định khi quyết toán cuối năm (Luật Thuế TNCN 109/2025/QH15).', en: 'Yes. It is employment income, added to the month paid for provisional withholding; the exact tax is settled at year-end (PIT Law 109/2025/QH15).' } },
      { q: { vi: 'Năm 2026 giảm trừ gia cảnh bao nhiêu?', en: 'What are the 2026 family deductions?' }, a: { vi: 'Bản thân 15.500.000 đ/tháng (186.000.000 đ/năm), mỗi người phụ thuộc 6.200.000 đ/tháng, theo NQ 110/2025/UBTVQH15, áp dụng từ kỳ tính thuế 2026.', en: '15,500,000 VND/month for yourself (186M/year) and 6,200,000 VND/month per dependent, per Resolution 110/2025/UBTVQH15, from tax period 2026.' } },
      { q: { vi: 'Thu nhập 240 triệu/năm, bảo hiểm 25,2 triệu, không người phụ thuộc thì thuế bao nhiêu?', en: 'Income 240M/year, insurance 25.2M, no dependents: how much tax?' }, a: { vi: 'Thu nhập tính thuế = 240.000.000 − 25.200.000 − 186.000.000 = 28.800.000 đ, nằm trong bậc 1 (đến 120 triệu/năm) thuế suất 5%: thuế cả năm = 1.440.000 đ. Nếu đã bị khấu trừ 2.000.000 đ thì được hoàn 560.000 đ.', en: 'Assessable income = 240M − 25.2M − 186M = 28.8M VND, in bracket 1 (up to 120M/year) at 5%: annual tax = 1,440,000 VND. If 2,000,000 VND was withheld, you get a 560,000 VND refund.' } },
      { q: { vi: 'Quyết toán năm 2026 có phải cộng tiền tăng ca không?', en: 'Does overtime pay count in the 2026 finalization?' }, a: { vi: 'Không, nếu làm thêm đúng điều kiện và giới hạn của pháp luật lao động: toàn bộ tiền làm thêm giờ, làm việc ban đêm được miễn thuế, không chỉ phần trả cao hơn ngày thường (khoản 8 Điều 4 Luật Thuế TNCN 109/2025/QH15, Điều 26 NĐ 253/2026/NĐ-CP). Phần trả cho số giờ vượt giới hạn vẫn chịu thuế. Thuế đã khấu trừ theo cách cũ trong năm 2026 được điều chỉnh khi quyết toán.', en: 'Not if the overtime meets the Labour Code conditions and limits: all overtime and night-work pay is exempt, not just the premium (PIT Law 109/2025/QH15 Art. 4(8); Decree 253/2026/ND-CP Art. 26). Pay for hours over the limits stays taxable. Tax withheld under the old rule in 2026 is corrected at finalization.' } },
      { q: { vi: "Hạn quyết toán thuế TNCN năm 2026 là ngày nào?", en: "What is the deadline for the 2026 PIT finalization?" }, a: { vi: "Công ty quyết toán thay cho người lao động: chậm nhất 31/03/2027. Cá nhân tự quyết toán: chậm nhất 30/04/2027, tức ngày cuối cùng của tháng thứ tư sau khi kết thúc năm (khoản 5 Điều 10 NĐ 252/2026/NĐ-CP). Vì 30/04/2027 là ngày nghỉ lễ nên hạn lùi sang ngày làm việc tiếp theo: 03/05/2027, hoặc 04/05/2027 nếu thứ Hai 3/5 được nghỉ bù cho 1/5 (thứ Bảy) (khoản 7 Điều 3).", en: "Employers filing for their staff: 31/03/2027 at the latest. Individuals filing themselves: 30/04/2027, the last day of the fourth month after year end (Decree 252/2026/ND-CP Art. 10(5)). Because 30/04/2027 is a public holiday, the deadline moves to the next working day: 03/05/2027, or 04/05/2027 if Monday 3/5 is taken as compensatory leave for 1/5 (Saturday) (Art. 3(7))." } },
      { q: { vi: "Khi nào được ủy quyền cho công ty quyết toán thuế, khi nào phải tự làm?", en: "When can my employer finalize for me, and when must I file myself?" }, a: { vi: "Được ủy quyền khi bạn chỉ có thu nhập tiền lương tại một công ty theo hợp đồng từ 3 tháng trở lên và đang làm ở đó lúc quyết toán, kể cả khi có thêm thu nhập nơi khác bình quân không quá 15 triệu đồng/tháng đã bị khấu trừ 10%. Các trường hợp còn lại (từ hai nơi trả lương, đã nghỉ việc lúc quyết toán) hoặc muốn trừ chi phí y tế, học phí, từ thiện thì tự quyết toán với cơ quan thuế (Điều 51 NĐ 253/2026/NĐ-CP).", en: "You can authorise your employer if your only salary income is from one employer under a contract of 3 months or more and you still work there at finalization time, even with other income averaging up to VND 15 million a month on which 10% was withheld. In other cases (two or more employers, no longer employed at finalization) or if you claim medical, tuition or charity deductions, you file with the tax authority yourself (Decree 253/2026/ND-CP Art. 51)." } },
      { q: { vi: "Chi phí khám chữa bệnh, học phí có được trừ khi tính thuế TNCN năm 2026 không?", en: "Are medical costs and tuition deductible for 2026 PIT?" }, a: { vi: "Có, từ kỳ tính thuế 2026: chi khám, chữa bệnh tại cơ sở y tế trong nước thuộc phạm vi danh mục bảo hiểm y tế chi trả được trừ tối đa 23 triệu đồng/năm; học phí tại cơ sở giáo dục, đào tạo trong nước tối đa 24 triệu đồng/năm, tính cho bạn và người phụ thuộc. Cần hóa đơn, chứng từ ghi thông tin của bạn hoặc người phụ thuộc, không tính phần đã được nguồn khác chi trả, và phải tự quyết toán (Điều 49, khoản 3 Điều 51 NĐ 253/2026/NĐ-CP).", en: "Yes, from tax period 2026: treatment costs at healthcare facilities in Vietnam within the list covered by health insurance are deductible up to VND 23 million a year, and tuition at education and training institutions in Vietnam up to VND 24 million a year, for you and your dependents. You need invoices naming you or the dependent, amounts paid by other sources do not count, and you must file the finalization yourself (Decree 253/2026/ND-CP Art. 49 and 51(3))." } }
    ]
  },
  {
    id: 'fire', section: 'finance', icon: '🔥',
    slug: { vi: 'tinh-lai-kep-nghi-huu-som', en: 'compound-interest-fire-calculator' },
    title: { vi: 'Lãi kép & nghỉ hưu sớm', en: 'Compound & FIRE' },
    seo: { vi: 'Tính lãi kép & kế hoạch nghỉ hưu sớm FIRE', en: 'Compound Interest & FIRE Retirement Calculator' },
    desc: { vi: 'Khi nào tự do tài chính?', en: 'When can you retire?' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Tính lãi kép: nhập vốn ban đầu, tiền góp mỗi tháng, lãi suất và số năm để xem số tiền có được từng năm. Có thêm kế hoạch nghỉ hưu sớm FIRE theo chi tiêu.', en: 'Compound interest calculator: starting amount, monthly deposit, rate and years give a year-by-year balance. Includes a FIRE early-retirement planner.' },
    // Các con số ví dụ trong FAQ được test/compound.test.mjs tính lại bằng src/lib/fire.js. Không nêu lãi suất thị trường cụ thể (không có nguồn chính thức).
    faq: [
      { q: { vi: 'Lãi kép là gì và tính thế nào?', en: 'What is compound interest and how is it calculated?' }, a: { vi: 'Lãi kép là tiền lãi được cộng vào gốc để tiếp tục sinh lãi. Với một khoản gửi một lần: số tiền cuối bằng vốn nhân với (1 + lãi suất năm) lũy thừa số năm. Ví dụ 100 triệu, 8%/năm, sau 10 năm thành khoảng 215.892.500 đ, trong khi lãi đơn chỉ được 180 triệu.', en: 'Interest is added to the principal and then earns interest itself. For a single deposit: final amount = principal × (1 + annual rate) to the power of the number of years. Example: 100 million VND at 8%/year becomes about 215,892,500 after 10 years, against 180 million with simple interest.' } },
      { q: { vi: 'Góp 3 triệu mỗi tháng thì sau 10 năm có bao nhiêu?', en: 'What do monthly deposits of 3 million VND grow to in 10 years?' }, a: { vi: 'Mỗi khoản góp sinh lãi kép từ lúc góp đến cuối kỳ. Ở mức 8%/năm, sau 10 năm bạn đã góp 360 triệu và có khoảng 540.372.820 đ, tức tiền lãi khoảng 180.372.820 đ. Công cụ quy lãi suất năm ra lãi tháng tương đương và tính tiền góp vào cuối mỗi tháng.', en: 'Each deposit compounds from the month it is made. At 8%/year you will have put in 360 million and hold about 540,372,820 VND after 10 years, so roughly 180,372,820 is interest. The tool converts the annual rate into its monthly equivalent and adds deposits at the end of each month.' } },
      { q: { vi: 'Bao lâu thì tiền tăng gấp đôi?', en: 'How long does money take to double?' }, a: { vi: 'Ước lượng nhanh bằng quy tắc 72: lấy 72 chia cho lãi suất năm. Ở 8%/năm là khoảng 9 năm (tính chính xác cũng ra 9,0 năm); ở 6%/năm là khoảng 12 năm (chính xác 11,9 năm).', en: 'Use the rule of 72: divide 72 by the annual rate. At 8%/year that is about 9 years (exactly 9.0); at 6%/year about 12 years (exactly 11.9).' } },
      { q: { vi: 'FIRE và quy tắc 4% là gì?', en: 'What are FIRE and the 4% rule?' }, a: { vi: 'FIRE là tích lũy đủ tài sản để tiền sinh lời trả được chi tiêu, không còn phụ thuộc vào lương. Quy tắc 4% ước lượng số tiền cần có bằng chi tiêu một năm chia cho 4%, tức 25 lần chi tiêu năm: tiêu 180 triệu/năm thì cần khoảng 4,5 tỷ. Quy tắc này rút ra từ dữ liệu thị trường Mỹ trong quá khứ, không phải cam kết; muốn thận trọng hơn có thể nhập 3% hoặc 3,5%.', en: 'FIRE means building enough assets that their returns cover your spending, so you no longer depend on a salary. The 4% rule estimates the target as one year of spending divided by 4%, i.e. 25 times annual spending: 180 million VND a year needs about 4.5 billion. It comes from historical US market data and is not a guarantee; enter 3% or 3.5% to be more cautious.' } },
      { q: { vi: 'Nên nhập lợi nhuận kỳ vọng bao nhiêu?', en: 'What expected return should I enter?' }, a: { vi: 'Không có con số chắc chắn. Tiền gửi ngân hàng ổn định nhưng lãi thấp hơn; cổ phiếu và quỹ cổ phiếu có thể cao hơn về dài hạn nhưng lên xuống mạnh và có năm lỗ. Nên thử vài kịch bản, kể cả mức thấp hơn dự tính 2–3 điểm phần trăm, để xem kế hoạch còn đứng vững không.', en: 'There is no certain figure. Bank deposits are stable but pay less; shares and equity funds may return more over the long run but swing widely and lose money in some years. Try several scenarios, including one 2–3 percentage points below your estimate, and see whether the plan still holds.' } },
      { q: { vi: 'Lạm phát ảnh hưởng thế nào đến kế hoạch?', en: 'How does inflation affect the plan?' }, a: { vi: 'Lạm phát làm giảm sức mua của tiền. Với lạm phát 4%/năm, 1 tỷ sau 20 năm chỉ mua được lượng hàng tương đương khoảng 456 triệu hôm nay. Vì vậy ở chế độ FIRE, mục tiêu tăng dần theo lạm phát và kết quả có thêm dòng sức mua thực theo giá hôm nay.', en: 'Inflation erodes purchasing power. At 4%/year, 1 billion VND in 20 years buys what about 456 million buys today. That is why the FIRE mode raises the target with inflation and also shows the real value in today’s money.' } },
      { q: { vi: 'Có lương hưu BHXH thì con số FIRE thay đổi ra sao?', en: 'How does a state pension change the FIRE number?' }, a: { vi: 'Lương hưu là khoản thu đều hằng tháng, nên từ khi nhận lương hưu, phần chi tiêu phải tự lo từ tài sản sẽ ít đi. Bạn có thể ước tính lương hưu bằng công cụ tính lương hưu của trang, rồi trừ khoản đó khỏi chi tiêu mỗi năm khi nhập.', en: 'A pension is a steady monthly income, so once it starts, less of your spending has to come from your own assets. Estimate it with the site’s pension calculator and subtract it from the yearly spending you enter.' } }
    ]
  },
  {
    id: 'numerology', section: 'destiny', icon: '🔢',
    slug: { vi: 'than-so-hoc', en: 'numerology-calculator' },
    title: { vi: 'Thần số học', en: 'Numerology' },
    seo: { vi: 'Thần số học Pitago – tra con số chủ đạo theo ngày sinh', en: 'Pythagorean Numerology Calculator' },
    desc: { vi: 'Số chủ đạo, năm cá nhân.', en: 'Life path, personal year.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Nhập ngày sinh để tra con số chủ đạo, số năm cá nhân, biểu đồ ngày sinh theo phương pháp Pitago, kèm luận giải điểm mạnh, điểm yếu. Mang tính tham khảo.', en: 'Enter your birth date to find your life path number, personal year and birth chart using the Pythagorean method, with strengths and challenges.' },
    // Câu trả lời khớp cách tính trong src/lib/numerology.js (ví dụ 15/3/1990 có trong test/numerology.test.mjs).
    faq: [
      { q: { vi: 'Con số chủ đạo được tính thế nào?', en: 'How is the Life Path number calculated?' }, a: { vi: 'Cộng tất cả chữ số của ngày, tháng, năm sinh dương lịch, rồi cộng tiếp các chữ số của tổng cho đến khi còn một chữ số; gặp 11, 22 hoặc 33 thì dừng. Ví dụ sinh ngày 15/3/1990: 1 + 5 + 3 + 1 + 9 + 9 + 0 = 28, 2 + 8 = 10, 1 + 0 = 1. Công cụ ghi phép cộng này ngay cạnh kết quả để bạn tự kiểm tra.', en: 'Add every digit of the birth date, then add the digits of the total until one digit is left; stop at 11, 22 or 33. For 15 March 1990: 1 + 5 + 3 + 1 + 9 + 9 + 0 = 28, 2 + 8 = 10, 1 + 0 = 1. The tool prints this working next to the result.' } },
      { q: { vi: 'Vì sao trang khác ra số chủ đạo 10 còn ở đây ra số 1?', en: 'Why do some sites give 10 where this tool gives 1?' }, a: { vi: 'Do khác quy ước, không phải tính sai. Công cụ dùng cách rút gọn Pitago phổ biến ở phương Tây: về 1–9 và giữ 11, 22, 33. Nhiều sách và trang ở Việt Nam theo David A. Phillips, chỉ rút đến khoảng 2–11 và 22/4, nên tổng 10 được giữ là số 10 và không có số chủ đạo 1. Hai cách cùng mô tả một nhóm tính cách (độc lập, chủ động). Khi kết quả là 1 hoặc 33, công cụ ghi thêm cách đọc kia.', en: 'It is a difference of convention, not an error. This tool uses the common Western Pythagorean reduction to 1–9 with 11, 22 and 33 kept. Many Vietnamese books follow David A. Phillips, who stops at 2–11 and 22/4, so a total of 10 stays 10 and there is no Ruling Number 1. Both describe the same traits. When the result is 1 or 33 the tool also states the other reading.' } },
      { q: { vi: 'Số 11, 22, 33 là gì?', en: 'What are 11, 22 and 33?' }, a: { vi: 'Đó là các số bậc thầy (master number). Khi tổng ra 11, 22 hoặc 33, công cụ giữ nguyên chứ không rút tiếp thành 2, 4, 6; vì vậy bạn thường thấy cách viết 11/2, 22/4, 33/6. Phần luận giải của các số này nhấn vào tiềm năng lớn đi kèm áp lực lớn.', en: 'They are master numbers. When the total is 11, 22 or 33 the tool keeps it instead of reducing to 2, 4 or 6, hence the notation 11/2, 22/4, 33/6. Their readings stress great potential that comes with great pressure.' } },
      { q: { vi: 'Năm cá nhân tính thế nào?', en: 'How is the Personal Year calculated?' }, a: { vi: 'Rút ngày sinh, tháng sinh và năm đang xem về một chữ số mỗi phần, cộng lại rồi rút về 1–9. Ví dụ sinh ngày 15/3, xem năm 2026: 15 thành 6, tháng 3 là 3, 2026 thành 1 (2 + 0 + 2 + 6 = 10, 1 + 0 = 1); 6 + 3 + 1 = 10 nên năm cá nhân là 1. Các năm cá nhân nối nhau thành chu kỳ 9 năm.', en: 'Reduce the birth day, the birth month and the chosen year to one digit each, add them and reduce to 1–9. Born on 15 March, year 2026: 15 gives 6, March is 3, 2026 gives 1; 6 + 3 + 1 = 10, so the Personal Year is 1. Personal years run in a nine-year cycle.' } },
      { q: { vi: 'Biểu đồ ngày sinh, mũi tên và số cô lập là gì?', en: 'What are the birth chart, arrows and isolated numbers?' }, a: { vi: 'Mỗi chữ số khác 0 trong ngày sinh được đặt vào ô của nó trên lưới 3×3 (hàng dưới 1-4-7, hàng giữa 2-5-8, hàng trên 3-6-9). Ba ô thẳng hàng cùng có số tạo thành mũi tên sức mạnh; ba ô thẳng hàng cùng trống là mũi tên trống. Số cô lập là số ở góc (1, 3, 7, 9) mà các ô sát bên đều trống.', en: 'Each non-zero digit of the birth date goes into its square on a 3×3 grid (bottom row 1-4-7, middle 2-5-8, top 3-6-9). Three filled squares in a line form an arrow of strength; three empty ones form an empty arrow. An isolated number is a corner number (1, 3, 7, 9) whose neighbouring squares are all empty.' } },
      { q: { vi: 'Có cần nhập họ tên không? Tên có dấu thì tính thế nào?', en: 'Do I need to enter my name?' }, a: { vi: 'Không bắt buộc. Nếu nhập, công cụ bỏ dấu tiếng Việt rồi đổi từng chữ cái ra số theo bảng Pitago (A, J, S = 1; B, K, T = 2; … I, R = 9) để tính chỉ số Sứ mệnh, Linh hồn, Nhân cách và vẽ biểu đồ tên, kèm những số vắng mặt trong tên. Nên nhập họ tên khai sinh đầy đủ.', en: 'It is optional. If you do, each letter becomes a number with the Pythagorean table (A, J, S = 1; B, K, T = 2; … I, R = 9) to give the Expression, Soul Urge and Personality numbers and a name chart with the numbers missing from the name. Use your full birth name.' } },
      { q: { vi: 'Thần số học có căn cứ khoa học không?', en: 'Is numerology scientific?' }, a: { vi: 'Không. Thần số học là một hệ thống quan niệm, chưa có nghiên cứu khoa học nào xác nhận. Kết quả ở đây mang tính tham khảo, giải trí, giúp bạn có thêm góc nhìn về bản thân; không nên dùng để quyết định chuyện tiền bạc, hôn nhân hay sức khỏe.', en: 'No. Numerology is a belief system that no scientific study has confirmed. The results are for reference and entertainment and offer another angle on yourself; do not use them to decide matters of money, marriage or health.' } }
    ]
  },
  {
    id: 'tarot', section: 'destiny', icon: '🃏',
    slug: { vi: 'boc-bai-tarot', en: 'tarot-reading' },
    title: { vi: 'Bốc bài Tarot', en: 'Tarot Reading' },
    seo: { vi: 'Bốc bài Tarot online miễn phí – tình yêu, sự nghiệp', en: 'Free Online Tarot Reading' },
    desc: { vi: 'Tình yêu, sự nghiệp.', en: 'Love, career.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Chọn chủ đề tình yêu, sự nghiệp hoặc tài chính rồi rút 1 hay 3 lá bài từ bộ 78 lá, xem ý nghĩa xuôi, ngược của từng lá. Chỉ để giải trí, suy ngẫm.', en: 'Pick love, career or money, then draw one or three cards from a full 78-card deck and read the upright or reversed meaning. For reflection only.' },
    // Câu trả lời khớp src/lib/tarot.js: 78 lá, xào ngẫu nhiên, 30% lá ngược, 4 kiểu trải, câu hỏi không vào link.
    faq: [
      { q: { vi: 'Bài được rút như thế nào?', en: 'How are the cards drawn?' }, a: { vi: 'Mỗi lần bấm, bộ bài đủ 78 lá (22 lá Ẩn Chính và 56 lá Ẩn Phụ) được xào ngẫu nhiên ngay trên trình duyệt của bạn, rồi lấy các lá trên cùng theo kiểu trải đã chọn. Mỗi lá có 30% khả năng ra chiều ngược. Không có lá nào bị trùng trong một lần trải.', en: 'On each press the full 78-card deck (22 Major and 56 Minor Arcana) is shuffled at random in your browser and the top cards fill the chosen spread. Each card has a 30% chance of coming out reversed. No card repeats within a spread.' } },
      { q: { vi: 'Lá ngược nghĩa là gì?', en: 'What does a reversed card mean?' }, a: { vi: 'Lá ngược là lá rút ra ở chiều đảo. Người đọc bài thường hiểu đó là ý nghĩa của lá đang bị chậm lại, bị cản trở hoặc đi quá đà, chứ không mặc định là điềm xấu. Công cụ ghi nghĩa riêng cho chiều xuôi và chiều ngược của từng lá.', en: 'A reversed card is one drawn upside down. Readers usually take it as the card’s meaning being delayed, blocked or overdone, not as a bad omen by default. The tool gives separate upright and reversed meanings for every card.' } },
      { q: { vi: 'Nên chọn kiểu trải bài nào?', en: 'Which spread should I choose?' }, a: { vi: 'Một lá để lấy một thông điệp ngắn trong ngày. Ba lá Quá khứ – Hiện tại – Tương lai để nhìn một việc theo diễn biến. Ba lá Tình yêu gồm Bạn – Đối phương – Mối quan hệ. Bốn lá Sự nghiệp gồm Tình hình hiện tại – Thử thách – Lời khuyên – Kết quả.', en: 'One card for a short message of the day. Three cards Past – Present – Future to follow how a matter unfolds. The Love spread reads You – Partner – Relationship. The four-card Career spread reads Situation – Challenge – Advice – Outcome.' } },
      { q: { vi: 'Bốc bao nhiêu lần là đủ?', en: 'How many times should I draw?' }, a: { vi: 'Mỗi câu hỏi nên bốc một lần. Bốc lại nhiều lần cho cùng một câu hỏi chỉ cho ra những lá ngẫu nhiên khác, không làm kết quả đúng hơn. Nếu muốn hỏi tiếp, hãy đổi sang một câu hỏi khác hoặc một khía cạnh khác của vấn đề.', en: 'Once per question. Drawing again for the same question only produces other random cards; it does not make the reading more accurate. To go further, ask a different question or another side of the matter.' } },
      { q: { vi: 'Lá Ẩn Chính và Ẩn Phụ khác nhau thế nào?', en: 'How do Major and Minor Arcana differ?' }, a: { vi: '22 lá Ẩn Chính (từ Kẻ Khờ đến Thế Giới) nói về những chủ đề lớn và bước ngoặt. 56 lá Ẩn Phụ chia bốn bộ Gậy, Cốc, Kiếm, Tiền, mỗi bộ 14 lá, nói về chuyện thường ngày: hành động, cảm xúc, suy nghĩ và vật chất.', en: 'The 22 Major Arcana (The Fool to The World) speak of big themes and turning points. The 56 Minor Arcana come in four suits of 14 cards, Wands, Cups, Swords and Pentacles, and speak of everyday action, feeling, thought and material matters.' } },
      { q: { vi: 'Câu hỏi của tôi có bị lưu lại không?', en: 'Is my question stored?' }, a: { vi: 'Không. Câu hỏi chỉ hiện trên màn hình của bạn, không được gửi đi đâu và không nằm trong link chia sẻ. Link chia sẻ chỉ chứa kiểu trải bài và các lá đã rút để người nhận thấy đúng trải bài đó.', en: 'No. The question only appears on your screen; it is not sent anywhere and is never part of the share link. The link holds just the spread and the cards drawn so the recipient sees the same reading.' } },
      { q: { vi: 'Tarot có đoán được tương lai không?', en: 'Can tarot predict the future?' }, a: { vi: 'Không có căn cứ khoa học cho việc đó. Ở đây lá bài được rút ngẫu nhiên và dùng như gợi ý để bạn suy ngẫm về câu hỏi của mình. Nội dung mang tính tham khảo, giải trí, không thay cho lời khuyên về tiền bạc, sức khỏe hay pháp lý.', en: 'There is no scientific basis for that. Here the cards are drawn at random and serve as prompts for reflecting on your question. The content is for reference and entertainment and no substitute for financial, medical or legal advice.' } }
    ]
  },
  {
    id: 'goodday', section: 'destiny', icon: '📅',
    slug: { vi: 'xem-ngay-tot-xau', en: 'auspicious-day-finder' },
    title: { vi: 'Xem ngày tốt', en: 'Lucky Days' },
    // Một danh sách ngày dùng chung cho mọi việc (chưa có tiêu chí riêng có nguồn cho cưới hỏi, khai trương…), nên tiêu đề
    // và mô tả không hứa lọc theo từng việc. Nguồn các ngày kỵ: src/lib/lunar.js.
    seo: { vi: 'Xem ngày tốt xấu trong tháng, giờ hoàng đạo, ngày kỵ', en: 'Auspicious Day & Lucky Hour Finder' },
    desc: { vi: 'Ngày hoàng đạo, ngày kỵ.', en: 'Lucky and taboo days.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Xem ngày hoàng đạo trong tháng theo lịch âm Việt Nam, loại ngày Tam Nương, Nguyệt Kỵ, Dương Công Kỵ, Thọ Tử, Sát Chủ; kèm giờ tốt, tuổi xung. Tham khảo.', en: 'Auspicious days in a month from the Vietnamese lunar calendar, minus traditional taboo days, with lucky hours and clashing zodiac ages. Folklore only.' },
    // Câu trả lời khớp tiêu chí và nguồn ghi trong src/lib/lunar.js (không thêm quy tắc ngoài lib).
    faq: [
      { q: { vi: 'Ngày hoàng đạo, hắc đạo là gì?', en: 'What are Hoàng Đạo and Hắc Đạo days?' }, a: { vi: 'Theo lịch cổ, mỗi ngày ứng với một trong 12 sao luân phiên, tính từ tháng âm lịch và chi của ngày. Sáu sao Thanh Long, Minh Đường, Kim Quỹ, Kim Đường (Bảo Quang), Ngọc Đường, Tư Mệnh là ngày hoàng đạo, được coi là tốt. Sáu sao Thiên Hình, Chu Tước, Bạch Hổ, Thiên Lao, Huyền Vũ, Câu Trận là ngày hắc đạo.', en: 'In the old almanacs each day falls under one of 12 rotating stars, found from the lunar month and the day’s earthly branch. Six of them (Thanh Long, Minh Đường, Kim Quỹ, Kim Đường, Ngọc Đường, Tư Mệnh) make a Hoàng Đạo day, considered auspicious; the other six make a Hắc Đạo day.' } },
      { q: { vi: 'Tam Nương, Nguyệt Kỵ, Dương Công Kỵ là những ngày nào?', en: 'Which days are Tam Nương, Nguyệt Kỵ and Dương Công Kỵ?' }, a: { vi: 'Tam Nương là mùng 3, 7, 13, 18, 22, 27 âm lịch mỗi tháng. Nguyệt Kỵ là mùng 5, 14, 23. Dương Công Kỵ gồm 13 ngày mỗi năm: 13 tháng Giêng, 11 tháng 2, 9 tháng 3, 7 tháng 4, 5 tháng 5, 3 tháng 6, mùng 1 và 29 tháng 7, 27 tháng 8, 25 tháng 9, 23 tháng 10, 21 tháng 11, 19 tháng Chạp. Sách lịch cổ ghi đây là những ngày nên tránh khởi sự việc lớn.', en: 'Tam Nương is lunar day 3, 7, 13, 18, 22 and 27 of every month. Nguyệt Kỵ is day 5, 14 and 23. Dương Công Kỵ is 13 fixed lunar dates a year, from the 13th of month 1 moving two days earlier each month to the 19th of month 12. Old almanacs list them as days to avoid for starting major undertakings.' } },
      { q: { vi: 'Thọ Tử, Sát Chủ là gì?', en: 'What are Thọ Tử and Sát Chủ days?' }, a: { vi: 'Đây là các ngày kỵ tính theo chi của ngày trong từng tháng âm lịch, ví dụ tháng Giêng ngày Tuất là Thọ Tử. Sách lịch cổ ghi Thọ Tử xấu cho mọi việc, còn Sát Chủ Âm và Sát Chủ Dương kỵ cất nhà, cưới gả. Bảng tra và nguồn sách được ghi ở mục “Cách xếp loại và nguồn các ngày kỵ” dưới kết quả.', en: 'They are taboo days found from the day’s earthly branch in each lunar month. Old almanacs mark Thọ Tử as bad for everything, and Sát Chủ Âm and Sát Chủ Dương as days to avoid building and weddings. The sources are listed under the results.' } },
      { q: { vi: 'Công cụ xếp loại Tốt, Bình thường, Xấu theo cách nào?', en: 'How are days rated Good, Neutral or Bad?' }, a: { vi: 'Tốt là ngày hoàng đạo và không phạm ngày kỵ nào. Bình thường là ngày hoàng đạo nhưng phạm Tam Nương hoặc Nguyệt Kỵ. Xấu là ngày hắc đạo, hoặc ngày phạm Dương Công Kỵ, Thọ Tử, Sát Chủ. Nếu bạn nhập ngày sinh, ngày xung tuổi bị trừ điểm và ngày hợp tuổi được cộng điểm, nhưng ngày đã phạm ngày kỵ thì vẫn không được xếp Tốt.', en: 'Good is a Hoàng Đạo day with no taboo. Neutral is a Hoàng Đạo day that falls on Tam Nương or Nguyệt Kỵ. Bad is a Hắc Đạo day, or one that falls on Dương Công Kỵ, Thọ Tử or Sát Chủ. With a date of birth, clashing days lose points and harmonious days gain points, but a taboo day is still never rated Good.' } },
      { q: { vi: 'Sinh tháng 1, tháng 2 dương lịch thì tính tuổi con gì?', en: 'Which zodiac year applies if I was born in January or February?' }, a: { vi: 'Tuổi tính theo năm âm lịch, nên người sinh trước Tết thuộc con giáp của năm trước. Ví dụ sinh ngày 20/1/1995 là trước Tết Ất Hợi (31/1/1995), nên tuổi Giáp Tuất chứ không phải Ất Hợi. Hãy nhập đủ ngày, tháng, năm sinh để công cụ tự đổi; nếu chỉ nhập năm, công cụ coi như bạn sinh sau Tết.', en: 'The zodiac follows the lunar year, so anyone born before Tết belongs to the previous year’s animal. Someone born on 20 January 1995, before Tết on 31 January 1995, is a Dog (Giáp Tuất), not a Pig (Ất Hợi). Enter the full date of birth and the tool converts it; with the year alone it assumes you were born after Tết.' } },
      { q: { vi: 'Xem ngày cưới cho cả cô dâu và chú rể thế nào?', en: 'How do I check a wedding date for both partners?' }, a: { vi: 'Nhập ngày sinh của cả hai người. Công cụ liệt kê ngày xung tuổi và ngày hợp tuổi của từng người trong tháng; ngày xung tuổi một trong hai người không được xếp Tốt. Công cụ chỉ xét lục xung, lục hợp và tam hợp giữa tuổi và ngày; chưa xét tuổi Kim Lâu, Tam Tai hay Hoang Ốc.', en: 'Enter both dates of birth. The tool lists each person’s clashing and harmonious days in the month, and a day that clashes with either person is never rated Good. Only the clash, six-harmony and trine relations between birth year and day are used; Kim Lâu, Tam Tai and Hoang Ốc are not considered.' } },
      { q: { vi: 'Lục xung, lục hợp, tam hợp là gì?', en: 'What are the clash, six harmonies and trines?' }, a: { vi: 'Đó là quan hệ giữa 12 con giáp. Lục xung là hai chi đối nhau: Tý–Ngọ, Sửu–Mùi, Dần–Thân, Mão–Dậu, Thìn–Tuất, Tỵ–Hợi. Lục hợp là sáu cặp hợp nhau: Tý–Sửu, Dần–Hợi, Mão–Tuất, Thìn–Dậu, Tỵ–Thân, Ngọ–Mùi. Tam hợp là bốn nhóm ba chi: Thân–Tý–Thìn, Dần–Ngọ–Tuất, Tỵ–Dậu–Sửu, Hợi–Mão–Mùi. Công cụ so chi tuổi của bạn với chi của từng ngày.', en: 'They are relations among the 12 zodiac animals. A clash is two opposite animals: Rat–Horse, Ox–Goat, Tiger–Monkey, Cat–Rooster, Dragon–Dog, Snake–Pig. The six harmonies are Rat–Ox, Tiger–Pig, Cat–Dog, Dragon–Rooster, Snake–Monkey, Horse–Goat. The trines are Monkey–Rat–Dragon, Tiger–Horse–Dog, Snake–Rooster–Ox, Pig–Cat–Goat. The tool compares your birth-year animal with each day’s.' } },
      { q: { vi: 'Xem ngày tốt xấu có căn cứ khoa học không?', en: 'Is choosing lucky days scientific?' }, a: { vi: 'Không. Đây là phong tục dựa trên các sách lịch cổ, không có căn cứ khoa học. Kết quả mang tính tham khảo, giải trí; việc chọn ngày vẫn nên dựa trước hết vào điều kiện thực tế như thời tiết, công việc và sự thuận tiện của gia đình.', en: 'No. It is a custom based on old almanacs with no scientific basis. The results are for reference and entertainment; practical conditions such as weather, work and family convenience should come first.' } }
    ]
  },
  {
    id: 'compress', section: 'tools', icon: '🗜️',
    slug: { vi: 'nen-anh-hang-loat', en: 'bulk-image-compressor' },
    title: { vi: 'Ảnh thẻ & Nén ảnh', en: 'ID Photo & Compress' },
    seo: { vi: 'Sửa ảnh thẻ đổi nền trắng, xanh và nén ảnh theo KB online', en: 'ID Photo Background Changer & KB Image Compressor' },
    desc: { vi: 'Đổi nền, cắt 3×4, 4×6, nén KB, tờ in 10×15.', en: 'ID backdrop, 3×4 crop, target KB, print sheet.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Đổi nền ảnh thẻ sang trắng hoặc xanh, cắt đúng cỡ 3×4, 4×6, nén theo KB và xếp tờ in 10×15 cm hoặc A4 ở 300 dpi. Xử lý trên máy, ảnh không tải lên.', en: 'Swap an ID photo background to white or blue, crop to 3×4 or 4×6, compress to a KB limit and lay out a 300 dpi print sheet. Runs on your device.' },
    faq: [
      // Tờ in: bố cục và số ảnh tính trong src/lib/photo-sheet.js (test/photo-sheet.test.mjs): 3×4 cm = 354×472 px ở 300 dpi,
      // giấy 4R 4×6 inch = 1200×1800 px, lề 5 mm, khe 2 mm → 8 ảnh 3×4 hoặc 4 ảnh 4×6; A4 → 36 ảnh 3×4 hoặc 18 ảnh 4×6.
      { q: { vi: 'Làm sao in ảnh thẻ 3×4, 4×6 ra đúng cỡ?', en: 'How do I print 3×4 or 4×6 cm ID photos at the right size?' }, a: { vi: 'Sau khi xử lý ảnh, kéo xuống mục "Tờ in ảnh thẻ", chọn cỡ ảnh và khổ giấy rồi tải file JPEG. Một tờ 10×15 cm (4R) xếp được 8 ảnh 3×4 hoặc 4 ảnh 4×6; tờ A4 xếp được 36 ảnh 3×4 hoặc 18 ảnh 4×6, có đường cắt mảnh quanh từng ảnh. File được ghi 300 dpi; khi in hãy chọn đúng khổ giấy, tỉ lệ 100% (Actual size), không chọn "Vừa trang giấy", và đo thử một ảnh trước khi cắt cả tờ.', en: 'After processing, scroll to "Printable photo sheet", choose the photo size and paper, and download the JPEG. A 10×15 cm (4R) sheet holds 8 photos of 3×4 cm or 4 of 4×6 cm; an A4 sheet holds 36 of 3×4 or 18 of 4×6, each with thin cut lines. The file is saved at 300 dpi; print on the matching paper at 100% (Actual size), not "Fit to page", and measure one photo before cutting the sheet.' } },
      // Ảnh hộ chiếu: Mẫu TK01 chú thích (1), Thông tư 31/2023/TT-BCA (hiệu lực 15/8/2023); mẫu thay bởi Thông tư
      // 69/2026/TT-BCA (ký 22/5/2026, áp dụng 01/7/2026); TTHC 1.001471 theo QĐ 4245/QĐ-BCA-QLXNC ngày 01/7/2026. Kiểm tra 12/2026.
      { q: { vi: 'Ảnh hộ chiếu Việt Nam cỡ bao nhiêu, nền màu gì?', en: 'What size and background does a Vietnamese passport photo need?' }, a: { vi: 'Cỡ 4×6 cm, phông nền trắng, mặt nhìn thẳng, đầu để trần, rõ mặt, rõ hai tai, không đeo kính, trang phục lịch sự, chụp không quá 6 tháng (chú thích mẫu tờ khai TK01, Thông tư 31/2023/TT-BCA; mẫu mới theo Thông tư 69/2026/TT-BCA áp dụng từ 01/7/2026). Bấm "Hộ chiếu VN 4×6" để cắt đúng cỡ và chọn sẵn nền trắng. Cỡ 3,5×4,5 cm là cỡ ảnh visa Schengen, không phải ảnh hộ chiếu Việt Nam.', en: '4×6 cm on a white background, facing the camera, head uncovered, both ears visible, no glasses, taken within the last 6 months (note to form TK01, Circular 31/2023/TT-BCA; new forms under Circular 69/2026/TT-BCA from 1 July 2026). 3.5×4.5 cm is the Schengen visa size, not the Vietnamese passport size.' } },
      { q: { vi: 'Đổi nền ảnh thẻ ở đây có dùng AI không?', en: 'Does the background swap use AI?' }, a: { vi: 'Không. Công cụ lấy màu ở mép trên và hai bên ảnh làm màu tường rồi thay bằng màu bạn chọn, xử lý ngay trên máy, ảnh không tải lên. Chụp trên tường trơn, khác màu áo sẽ đẹp nhất. Nếu phần áo bị đổi màu theo nền, công cụ sẽ cảnh báo; khi áo hoặc tóc trùng màu tường, mở "✎ Cắt & Đổi nền" và dùng cọ "Giữ người" để tô lại.', en: 'No. It takes the colour at the top and side edges as the wall and replaces it, on your device, without uploading. A plain wall that differs from your clothes works best. You get a warning if the clothes changed colour too; when clothes or hair match the wall, open "✎ Fine-tune" and paint them back with the "Keep body" brush.' } },
      { q: { vi: 'Ép ảnh xuống ≤ 100 KB có làm đổi kích thước ảnh không?', en: 'Does compressing to ≤ 100 KB change the pixel size?' }, a: { vi: 'Với các cỡ ảnh thẻ (3×4, 4×6, hộ chiếu, visa) công cụ chỉ hạ chất lượng nén, giữ nguyên số điểm ảnh; nếu vẫn không đạt, kết quả ghi "Chưa đạt" để bạn chọn mức KB lớn hơn. Ở chế độ giữ tỷ lệ gốc, ảnh được thu nhỏ dần tới khi đạt. Ảnh PNG được lưu sang JPEG vì PNG không nén theo KB được. Giới hạn tính chặt: ≤ 100 KB nghĩa là không quá 100.000 byte.', en: 'For ID sizes (3×4, 4×6, passport, visa) only the compression quality is lowered and the pixel size is kept; if the limit still cannot be met the result says so. In original-ratio mode the photo is scaled down until it fits. PNG is saved as JPEG because PNG cannot be compressed to a size. Limits are strict: ≤ 100 KB means at most 100,000 bytes.' } }
    ]
  },
  {
    id: 'textcount', section: 'tools', icon: '📝',
    slug: { vi: 'dem-so-tu-ky-tu', en: 'word-character-counter' },
    title: { vi: 'Đếm từ, ký tự, bỏ dấu', en: 'Word & Character Counter' },
    seo: { vi: 'Đếm số từ, ký tự online – bỏ dấu tiếng Việt, đổi chữ hoa', en: 'Word & Character Counter – Free, Private' },
    desc: { vi: 'Đếm từ, ký tự, câu; bỏ dấu, đổi hoa/thường.', en: 'Count words, characters; change case.' },
    // Meta description (120–155 ký tự).
    meta: { vi: 'Đếm số từ, ký tự (có và không khoảng trắng), câu, đoạn và thời gian đọc; bỏ dấu tiếng Việt, đổi chữ hoa/thường, tạo slug. Xử lý ngay trên máy bạn.', en: 'Count words, characters with and without spaces, sentences and reading time; change case, remove accents and make URL slugs. Runs in your browser.' },
    faq: [
      { q: { vi: 'Đếm ký tự có tính khoảng trắng không?', en: 'Do spaces count as characters?' }, a: { vi: 'Công cụ hiện cả hai: tổng ký tự (gồm khoảng trắng, xuống dòng) và ký tự không tính khoảng trắng. Chữ có dấu như "ệ" được tính là 1 ký tự.', en: 'Both are shown: total characters (including spaces and line breaks) and characters without spaces. Accented letters count as one character.' } },
      { q: { vi: 'Làm sao bỏ dấu tiếng Việt nhanh?', en: 'How do I remove Vietnamese accents?' }, a: { vi: 'Dán văn bản rồi bấm "Bỏ dấu tiếng Việt": "Đường phố Hà Nội" thành "Duong pho Ha Noi". Bấm "Hoàn tác" nếu muốn lấy lại bản gốc.', en: 'Paste the text and press "Remove accents": "Đường phố Hà Nội" becomes "Duong pho Ha Noi". Press Undo to restore it.' } },
      { q: { vi: 'Bài thuyết trình 1.000 từ nói trong bao lâu?', en: 'How long is a 1,000-word speech?' }, a: { vi: 'Khoảng 7–8 phút với tốc độ nói trung bình 130 từ/phút; đọc thầm mất khoảng 5 phút (200 từ/phút).', en: 'About 7–8 minutes at an average 130 words per minute; silent reading takes about 5 minutes (200 wpm).' } },
      { q: { vi: 'Tin nhắn SMS có dấu được bao nhiêu ký tự?', en: 'How many characters fit in an SMS?' }, a: { vi: 'Chỉ cần một chữ ngoài bảng ký tự GSM (ă, ê, ơ, đ, dấu thanh…), cả tin được gửi dạng Unicode: 70 ký tự cho 1 tin, tin dài thì 67 ký tự mỗi phần. Không dấu được 160 ký tự (nối tin 153 mỗi phần). Công cụ đếm số tin theo đúng cách này.', en: 'Plain GSM text fits 160 characters (153 per part of a long message). One character outside the GSM set, such as most Vietnamese accents or an emoji, switches the whole message to Unicode: 70 characters, or 67 per part.' } }
    ]
  },
  {
    id: 'qr', section: 'tools', icon: '🔳',
    slug: { vi: 'tao-ma-qr-chuyen-khoan', en: 'qr-code-generator' },
    title: { vi: 'Tạo mã QR chuyển khoản', en: 'QR Code Generator' },
    seo: { vi: 'Tạo mã QR chuyển khoản ngân hàng VietQR, QR link, WiFi miễn phí', en: 'Free QR Code Generator – Link, Text, WiFi, VietQR' },
    desc: { vi: 'VietQR mọi ngân hàng, QR link, WiFi.', en: 'VietQR bank, link, text and WiFi QR.' },
    // Meta description (120–155 ký tự).
    meta: { vi: 'Tạo mã QR chuyển khoản VietQR cho Vietcombank, MB, Techcombank, BIDV… kèm số tiền, nội dung; QR link, WiFi. Tải PNG miễn phí, không gửi dữ liệu đi.', en: 'Make free QR codes for links, text and WiFi, plus VietQR bank-transfer codes for Vietnamese banks with amount and note. Download PNG; nothing is uploaded.' },
    faq: [
      { q: { vi: 'Mã QR chuyển khoản này quét bằng app nào?', en: 'Which apps can scan the bank QR?' }, a: { vi: 'Mã theo chuẩn VietQR của NAPAS 247 nên quét được bằng app của hầu hết ngân hàng và ví tại Việt Nam. App sẽ tự điền ngân hàng, số tài khoản, số tiền và nội dung; người chuyển vẫn thấy tên chủ tài khoản để kiểm tra trước khi xác nhận.', en: 'It follows the NAPAS 247 VietQR standard, so most Vietnamese banking and wallet apps can scan it and prefill the bank, account, amount and note.' } },
      { q: { vi: 'Có cần nhập số tiền không?', en: 'Do I need to enter an amount?' }, a: { vi: 'Không bắt buộc. Để trống số tiền sẽ tạo mã tĩnh dùng nhiều lần (in dán quầy bán hàng); nhập số tiền sẽ tạo mã cho đúng một khoản thanh toán.', en: 'No. Leave it blank for a reusable static code; enter an amount for a one-off payment code.' } },
      { q: { vi: 'Làm sao in mã QR để dán quầy?', en: 'How do I print a QR sign for my counter?' }, a: { vi: 'Sau khi tạo mã chuyển khoản, chọn khổ ở mục "Bảng QR in quầy" (A6 đứng, ảnh dọc 4:5 hoặc tờ A4 gồm 4 bảng) rồi bấm tải. Ảnh có sẵn tên cửa hàng, ngân hàng, số tài khoản, tên chủ tài khoản và số tiền (nếu nhập) để khách đối chiếu trước khi quét. Hãy quét thử bằng app ngân hàng của bạn trước khi in.', en: 'After creating the transfer code, pick a size under "Printable QR card" (A6 portrait, 4:5 image or an A4 sheet with four cards) and download. The image shows the shop name, bank, account number, holder and amount (if entered) so customers can check before scanning. Test it with your own banking app before printing.' } },
      { q: { vi: 'Nội dung chuyển khoản trong mã QR dài tối đa bao nhiêu?', en: 'How long can the transfer note in the QR be?' }, a: { vi: 'Công cụ ghi tối đa 25 ký tự không dấu vào mã; phần dài hơn bị cắt và công cụ sẽ báo rõ phần bị mất. Vì vậy nên đưa mã đơn hàng lên đầu, ví dụ "DH123 Nguyen Van A".', en: 'The tool writes at most 25 unaccented characters into the code; anything longer is cut and the tool tells you what was dropped. Put the order code first, e.g. "ORDER123 John".' } },
      { q: { vi: 'Tạo mã QR ở đây có an toàn không?', en: 'Is it safe?' }, a: { vi: 'Mã được tạo ngay trên trình duyệt của bạn; số tài khoản, mật khẩu WiFi không được gửi lên máy chủ. Mã QR chuyển khoản chỉ cho phép người khác chuyển tiền vào tài khoản, không thể rút tiền.', en: 'Codes are generated in your browser and nothing is uploaded. A transfer QR only lets people send money to your account.' } }
    ]
  },
  {
    id: 'moneywords', section: 'tools', icon: '🔤',
    slug: { vi: 'doc-so-tien-thanh-chu', en: 'amount-in-words' },
    title: { vi: 'Số tiền bằng chữ', en: 'Amount in Words' },
    seo: { vi: 'Đọc số tiền thành chữ chuẩn hóa đơn (VNĐ, USD)', en: 'Amount in Words (VND, USD)' },
    desc: { vi: 'Cho hóa đơn, chứng từ.', en: 'For invoices.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Nhập số tiền để đọc thành chữ tiếng Việt đúng cách viết trên hóa đơn GTGT, ủy nhiệm chi, hợp đồng: "Một triệu năm trăm nghìn đồng". Hỗ trợ VNĐ và USD.', en: 'Turn a number into words for invoices, cheques and contracts, in English or Vietnamese, for VND and USD amounts. Copy the result into your document.' }
  },
  {
    id: 'documents', section: 'tools', icon: '📄',
    slug: { vi: 'tao-cv-hop-dong-mau', en: 'cv-contract-templates' },
    title: { vi: 'CV & Hợp đồng', en: 'CV & Contracts' },
    // Số mẫu đếm từ dữ liệu (cvTemplates: 108 bố cục, 11 màu) – test/cv-labels.test.mjs báo lỗi nếu lệch.
    seo: { vi: 'Tạo CV xin việc & hợp đồng mẫu miễn phí – 108 mẫu CV', en: 'Free CV Builder & Contract Templates – 108 CV Layouts' },
    desc: { vi: '108 mẫu CV, xuất PDF, Word.', en: '108 CV layouts, PDF, Word.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Điền thông tin một lần để tạo CV xin việc với nhiều mẫu, đổi màu, xuất PDF hoặc Word; kèm hợp đồng lao động, thuê nhà mẫu. Không cần đăng ký.', en: 'Fill in your details once to build a CV from many layouts and colours, export to PDF or Word, and draft common contracts. No sign-up needed.' },
    faq: [
      { q: { vi: 'Xuất CV ra PDF thế nào cho đúng khổ A4?', en: 'How do I save my CV as an A4 PDF?' }, a: { vi: 'Bấm "⬇ PDF (A4)", chọn "Lưu dưới dạng PDF", khổ A4, lề "Không có" và bật "Đồ họa nền". Dòng "Bản in: … trang A4" dưới bản xem trước cho biết CV dài mấy trang; nếu hơn 1 trang, chọn "Thu gọn nhiều chữ" hoặc "Sát gọn 1 trang" trong phần tinh chỉnh.', en: 'Press "⬇ PDF (A4)", choose "Save as PDF", A4, margins "None" and turn on "Background graphics". The "Print: … A4 page" line under the preview shows how many pages the CV takes; if it is more than one, choose "Compact" or "Tight 1-Page".' } },
      { q: { vi: 'Hợp đồng mẫu ở đây dùng được ngay không?', en: 'Can I use these contract templates as they are?' }, a: { vi: 'Đây là mẫu tham khảo soạn theo nội dung luật yêu cầu, mỗi mẫu ghi căn cứ pháp lý (ví dụ Bộ luật Dân sự 2015, Bộ luật Lao động 2019). Các hợp đồng này không có mẫu bắt buộc của Nhà nước; hãy đọc kỹ, sửa cho đúng thỏa thuận thực tế và hỏi luật sư với giao dịch giá trị lớn.', en: 'They are reference templates that contain what the cited law requires, with the legal basis shown on each. Read them carefully, adapt them to your actual agreement and get legal advice for large transactions.' } },
      { q: { vi: 'Mã QR chuyển khoản trên hợp đồng, báo giá lấy từ đâu?', en: 'Where does the payment QR on contracts and quotes come from?' }, a: { vi: 'Chỉ hiện khi bạn tự nhập ngân hàng và số tài khoản của mình; để trống thì văn bản không có mã QR hay số tài khoản nào. Mã được tạo ngay trên máy theo chuẩn VietQR; người chuyển vẫn thấy tên chủ tài khoản trong app ngân hàng trước khi xác nhận.', en: 'It appears only when you enter your own bank and account number; leave them blank and the document has no QR or account. The VietQR code is generated on your device.' } },
      { q: { vi: 'Thông tin trong CV có bị gửi đi đâu không?', en: 'Is my CV data sent anywhere?' }, a: { vi: 'Không. Nội dung CV bạn nhập không được gửi lên máy chủ, chỉ lưu trong trình duyệt của máy này để lần sau mở lại. Công cụ chỉ kết nối dịch vụ ngoài khi bạn bấm "Nạp GitHub" (gửi tên tài khoản GitHub để đọc hồ sơ công khai) hoặc "Avatar Minh họa" (tải một ảnh minh họa ngẫu nhiên từ DiceBear, không gửi họ tên).', en: 'No. The CV content you type is not sent to a server; it is stored only in this browser so you can come back to it. The tool only contacts outside services when you press "Sync GitHub" (sends the GitHub username to read the public profile) or "Illustrated Avatar" (loads a random illustration from DiceBear; your name is not sent).' } },
      { q: { vi: 'File Word tải về có giống bản PDF không?', en: 'Does the Word file look like the PDF?' }, a: { vi: 'Không. Word không dựng được bố cục cột, lưới và biểu tượng của các mẫu CV, nên bản Word của CV là bản chữ một cột dựng từ nội dung bạn nhập (họ tên, liên hệ, kinh nghiệm, học vấn, kỹ năng) để sửa tiếp trong Word hoặc Google Docs. Cần đúng thiết kế, màu và ảnh thì tải PDF. Hợp đồng, báo giá xuất Word giữ nguyên nội dung và bảng; mã QR được chèn dạng ảnh.', en: 'No. Word cannot render the columns, grids and icons of the CV designs, so the Word export of a CV is a one-column text version built from what you typed, for further editing in Word or Google Docs. Use PDF for the exact design, colours and photo. Contracts and quotes keep their text and tables in Word; the QR code is inserted as an image.' } },
      { q: { vi: 'Mẫu CV nào dễ đọc với phần mềm lọc hồ sơ (ATS)?', en: 'Which CV designs are easy for applicant tracking systems (ATS) to read?' }, a: { vi: 'Bấm bộ lọc "Dễ đọc với ATS (1 cột, không ảnh)": đó là các mẫu một cột, không ảnh, không lưới hay biểu tượng, chữ đi theo đúng thứ tự đọc. Không có một "chuẩn ATS" chung và trang chưa thử trên phần mềm cụ thể nào, nên hãy xem đây là gợi ý về bố cục; mẫu hai cột hoặc có ảnh hợp với hồ sơ gửi trực tiếp cho người đọc hơn.', en: 'Use the "ATS-readable (1 column, no photo)" filter: those designs have one column, no photo, no grids or icons, and text in reading order. There is no single "ATS standard" and the designs have not been tested on any specific system, so treat this as layout guidance; two-column or photo designs suit applications read by a person.' } }
    ]
  },
  {
    id: 'forms', section: 'tools', icon: '📝',
    slug: { vi: 'mau-don', en: 'letter-templates' },
    title: { vi: 'Mẫu đơn', en: 'Letter Templates' },
    seo: { vi: 'Mẫu đơn xin nghỉ việc, xin việc, nghỉ phép – điền online', en: 'Vietnamese Letter Templates – Resignation, Leave' },
    desc: { vi: 'Nghỉ việc, xin việc, nghỉ phép.', en: 'Resignation, leave, application.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Điền họ tên, chức vụ, ngày nghỉ, lý do để có ngay đơn xin nghỉ việc, xin việc, nghỉ phép, nghỉ học, giấy ủy quyền đúng bố cục; in hoặc lưu PDF miễn phí.', en: 'Enter name, role, dates and reason to get a Vietnamese resignation letter, job application, leave request or power of attorney to print or save as PDF.' },
    faq: [
      { q: { vi: 'Xin nghỉ việc phải báo trước bao lâu?', en: 'Notice period?' }, a: { vi: 'Theo Điều 35 Bộ luật Lao động 2019: 45 ngày với HĐ không xác định thời hạn, 30 ngày với HĐ 12–36 tháng, 3 ngày làm việc với HĐ dưới 12 tháng.', en: 'Labour Code 2019 Art. 35: 45 days, 30 days, or 3 working days depending on contract.' } },
      { q: { vi: 'Có mẫu đơn xin nghỉ việc bắt buộc không?', en: 'Is there a mandatory form?' }, a: { vi: 'Không. Pháp luật không quy định mẫu; chỉ cần thông báo bằng văn bản, rõ ngày nghỉ. Nhiều công ty có mẫu riêng.', en: 'No mandatory form; a written notice with the date is enough.' } },
      { q: { vi: 'Mẫu đơn ly hôn lấy ở đâu?', en: 'Divorce forms?' }, a: { vi: 'Đơn ly hôn là mẫu của Tòa án (đơn khởi kiện ly hôn đơn phương, đơn yêu cầu công nhận thuận tình ly hôn). Hãy lấy mẫu đang áp dụng tại Tòa án nơi nộp hồ sơ để tránh bị trả đơn.', en: 'Divorce petitions use court forms; get the current one from the court.' } }
    ]
  },
  {
    id: 'portfolio', section: 'tools', icon: '🎨',
    slug: { vi: 'tao-portfolio-online', en: 'portfolio-website-builder' },
    title: { vi: 'Portfolio', en: 'Portfolio' },
    // Số mẫu đếm từ dữ liệu (PORTFOLIO_STYLES: 120 mẫu) – test/cv-labels.test.mjs báo lỗi nếu lệch.
    seo: { vi: 'Tạo portfolio online miễn phí – 120 mẫu, tự dàn trang theo ảnh', en: 'Free Portfolio Website Builder – 120 Templates, Auto Layout' },
    desc: { vi: '120 mẫu, tự sắp xếp Logo, Banner & Sản phẩm.', en: '120 styles, auto-arrange Logo, Banner & Products.' },
    // Meta description (120–155 ký tự); số liệu khớp src/lib + src/config.
    meta: { vi: 'Chọn 1 trong 120 mẫu portfolio, tải logo, banner, ảnh sản phẩm lên để công cụ tự dàn trang theo tỉ lệ ảnh; xuất 1 file HTML, có hướng dẫn đăng miễn phí.', en: 'Pick from 120 portfolio templates, upload logos, banners and product shots for auto layout by image ratio, and export a 1-file HTML site to host free.' },
    faq: [
      { q: { vi: 'Tự dàn trang hoạt động thế nào, có dùng AI không?', en: 'How does the auto-layout work? Is it AI?' }, a: { vi: 'Không dùng AI. Công cụ đọc tỉ lệ từng ảnh (ngang, dọc, vuông, banner) rồi xếp vào lưới theo chế độ bạn chọn: tự động, bento, lookbook hoặc catalog.', en: 'No AI. It reads each image ratio (landscape, portrait, square, banner) and places it in the grid mode you pick: smart, bento, lookbook or catalog.' } },
      { q: { vi: 'Xuất portfolio xong thì đăng lên mạng thế nào?', en: 'How do I publish the exported portfolio?' }, a: { vi: 'Bấm tải về để nhận 1 file HTML chứa cả trang, rồi mở mục "Đăng portfolio lên mạng miễn phí" ngay dưới công cụ: tải file với tên index.html (hoặc bản .zip) và làm theo từng bước cho GitHub Pages, Cloudflare Pages hoặc Netlify. Cả ba đều có gói miễn phí (đối chiếu tài liệu của từng dịch vụ tháng 12/2026). Địa chỉ trang có dạng ten-ban.github.io/portfolio hoặc ten-du-an.pages.dev; tên miền riêng là tùy chọn.', en: 'Download the single HTML file, then open "Put your portfolio online for free" under the tool: download it as index.html (or the .zip) and follow the steps for GitHub Pages, Cloudflare Pages or Netlify. All three have a free plan (checked against their documentation in December 2026). The address looks like your-name.github.io/portfolio or your-project.pages.dev; a custom domain is optional.' } },
      { q: { vi: 'Khối nhận cọc VietQR trên portfolio hiện khi nào?', en: 'When does the VietQR deposit block appear?' }, a: { vi: 'Chỉ khi bạn nhập ngân hàng và số tài khoản của chính mình. Để trống thì portfolio không có mã QR hay số tài khoản nào; khách vẫn liên hệ qua email, Zalo hoặc link thanh toán bạn điền.', en: 'Only when you enter your own bank and account number. Leave them blank and the portfolio shows no QR or account; clients can still reach you by email, phone or your payment link.' } },
      { q: { vi: 'Ảnh tải lên có bị gửi lên máy chủ không?', en: 'Are my uploaded images sent to a server?' }, a: { vi: 'Không. Ảnh được thu nhỏ và ghép vào trang ngay trong trình duyệt; bản nháp chỉ lưu trong trình duyệt của máy này.', en: 'No. Images are resized and placed in the page inside your browser; drafts are stored only in this browser.' } }
    ]
  }
];

// Market classification: 'vn' = Vietnam-specific law/culture, 'intl' = US/Western-specific, 'global' = Universal (adapts to both markets).
export const VN_ONLY_TOOL_IDS = new Set([
  'lunar', 'electric', 'water', 'address', 'holidays', 'diemtb',
  'salary', 'pitannual', 'maternity', 'lumpsum', 'pension', 'retireage',
  'severance', 'hkd', 'truocba', 'overtime', 'goodday'
]);
export const INTL_ONLY_TOOL_IDS = new Set(['mortgage']); // 'tip': trang tiếng Việt nay là chia hóa đơn bằng VND nên thuộc nhóm dùng chung

// Order of tools inside a section page, the search index and the "ví dụ tính sẵn" lists.
// English edition: studio and global calculators first.
const PRIORITY_ORDER = ['portfolio', 'documents', 'compress', 'qr', 'forms', 'fire', 'mortgage', 'salary', 'pitannual', 'loan', 'savings', 'bmi', 'gpa', 'ielts', 'numerology', 'tarot'];
// Vietnamese edition (audit home-6): what the homepage H1 and the section descriptions promise comes first:
// địa chỉ mới, lương & thuế, lịch âm, điện nước, BHXH. Portfolio/CV stay first only inside their own section.
const PRIORITY_ORDER_VI = [
  'address', 'salary', 'lunar', 'electric', 'pitannual', 'overtime', 'severance', 'lumpsum', 'maternity', 'pension', 'retireage',
  'water', 'holidays', 'hkd', 'vat', 'loan', 'savings', 'truocba', 'fx', 'fire',
  'diemtb', 'gpa', 'ielts', 'bmi', 'pregnancy', 'age', 'datediff', 'countdown', 'percent', 'convert', 'area',
  'goodday', 'numerology', 'tarot',
  'documents', 'forms', 'compress', 'qr', 'moneywords', 'portfolio', 'textcount'
];
/** Tool ids, most wanted first, for a language. Tools not listed keep their registry order after these. */
export const toolPriority = (lang = 'vi') => (lang === 'en' ? PRIORITY_ORDER : PRIORITY_ORDER_VI);

for (const t of TOOLS) {
  /** @type {any} */ (t).market = VN_ONLY_TOOL_IDS.has(t.id) ? 'vn' : INTL_ONLY_TOOL_IDS.has(t.id) ? 'intl' : 'global';
}

export const getTool = (id) => TOOLS.find((t) => t.id === id);

function sortByPriority(list, lang = 'en') {
  const order = toolPriority(lang);
  return [...list].sort((a, b) => {
    const ia = order.indexOf(a.id);
    const ib = order.indexOf(b.id);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
  });
}

export function primaryToolsIn(section, lang = 'vi') {
  const all = TOOLS.filter((t) => t.section === section);
  const filtered = lang === 'en'
    ? all.filter((t) => /** @type {any} */ (t).market !== 'vn')
    : all.filter((t) => /** @type {any} */ (t).market !== 'intl');
  return sortByPriority(filtered, lang);
}

export function secondaryToolsIn(section, lang = 'vi') {
  const all = TOOLS.filter((t) => t.section === section);
  return lang === 'en'
    ? all.filter((t) => /** @type {any} */ (t).market === 'vn')
    : all.filter((t) => /** @type {any} */ (t).market === 'intl');
}

export function marketBadge(toolOrId, lang = 'vi') {
  const t = typeof toolOrId === 'string' ? getTool(toolOrId) : toolOrId;
  const m = /** @type {any} */ (t)?.market || 'global';
  if (m === 'vn') {
    return {
      code: 'vn',
      label: lang === 'vi' ? '🇻🇳 Chuẩn Việt Nam' : '🇻🇳 Vietnam Local',
      cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
    };
  }
  if (m === 'intl') {
    return {
      code: 'intl',
      label: lang === 'vi' ? '🌍 Chuẩn Quốc tế (US)' : '🇺🇸 US & Global',
      cls: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
    };
  }
  return {
    code: 'global',
    label: lang === 'vi' ? '🌐 Đa thị trường' : '🌐 Global Standard',
    cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
  };
}

/**
 * Up to 3 things people usually do right after using a tool (audit home-8, cross-1, trust-1, study-discover).
 * The map lives in ./related-tools.js. A tool without an entry gets the other tools of its own section.
 * Returns tool objects; a static page (`page:<key>` in the map) comes back as { id, icon, title, desc, href }.
 */
export function nextStepToolsFor(toolId, lang = 'vi') {
  const self = getTool(toolId);
  const out = [];
  const push = (item) => { if (item && item.id !== toolId && !out.some((x) => x.id === item.id)) out.push(item); };
  for (const key of relatedIds(toolId, lang)) {
    if (key.startsWith('page:')) {
      const p = RELATED_PAGES[key.slice(5)];
      if (p && (!p.lang || p.lang.includes(lang))) push({ id: key, ...p });
    } else push(getTool(key));
  }
  if (out.length < 3 && self) for (const t of primaryToolsIn(self.section, lang)) push(t);
  return out.slice(0, 3);
}
export const toolsIn = (section) => TOOLS.filter((t) => t.section === section);

export function sectionUrl(sectionId, lang = 'vi') {
  const s = SECTIONS[sectionId];
  return (lang === 'en' ? '/en/' : '/') + s.slug[lang];
}

export function toolUrl(toolOrId, lang = 'vi') {
  const t = typeof toolOrId === 'string' ? getTool(toolOrId) : toolOrId;
  return sectionUrl(t.section, lang) + '/' + t.slug[lang];
}

export function recordUrl(record) {
  return sectionUrl(record.section, record.lang) + '/' + record.slug;
}

export const homeUrl = (lang) => (lang === 'en' ? '/en' : '/');

