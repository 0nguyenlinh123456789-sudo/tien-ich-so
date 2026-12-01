// Tarot deck (78 cards). Majors have hand-written meanings; each of the 56 minors has its own meaning from Waite (see MINORS).

export const MAJORS = [
  { n: 0, vi: 'Kẻ Khờ', en: 'The Fool', up: { vi: 'Khởi đầu mới, tự do, dám mạo hiểm và tin vào hành trình.', en: 'New beginnings, freedom, a leap of faith.' }, rev: { vi: 'Liều lĩnh thiếu suy nghĩ, ngập ngừng không dám bắt đầu.', en: 'Recklessness, hesitation, fear of the unknown.' } },
  { n: 1, vi: 'Nhà Ảo Thuật', en: 'The Magician', up: { vi: 'Bạn có đủ công cụ và năng lực để biến ý tưởng thành hiện thực.', en: 'Manifestation, skill, resourcefulness.' }, rev: { vi: 'Tài năng bị lãng phí, thao túng hoặc thiếu tập trung.', en: 'Wasted talent, manipulation, poor planning.' } },
  { n: 2, vi: 'Nữ Tư Tế', en: 'The High Priestess', up: { vi: 'Trực giác, bí ẩn, hãy lắng nghe tiếng nói bên trong.', en: 'Intuition, mystery, inner voice.' }, rev: { vi: 'Bỏ qua trực giác, bí mật bị che giấu.', en: 'Ignored intuition, hidden agendas.' } },
  { n: 3, vi: 'Hoàng Hậu', en: 'The Empress', up: { vi: 'Sung túc, nuôi dưỡng, sáng tạo và sinh sôi nảy nở.', en: 'Abundance, nurturing, fertility, creativity.' }, rev: { vi: 'Phụ thuộc, bỏ bê bản thân, bế tắc sáng tạo.', en: 'Dependence, self-neglect, creative block.' } },
  { n: 4, vi: 'Hoàng Đế', en: 'The Emperor', up: { vi: 'Kỷ luật, cấu trúc, quyền lực và sự ổn định.', en: 'Authority, structure, stability.' }, rev: { vi: 'Độc đoán, cứng nhắc hoặc mất kiểm soát.', en: 'Domination, rigidity, lack of discipline.' } },
  { n: 5, vi: 'Giáo Hoàng', en: 'The Hierophant', up: { vi: 'Truyền thống, người dẫn dắt, học hỏi theo khuôn mẫu.', en: 'Tradition, mentorship, conformity.' }, rev: { vi: 'Phá vỡ lề lối, nghi ngờ niềm tin cũ.', en: 'Rebellion, challenging the status quo.' } },
  { n: 6, vi: 'Tình Nhân', en: 'The Lovers', up: { vi: 'Tình yêu, sự hòa hợp và một lựa chọn quan trọng từ trái tim.', en: 'Love, harmony, meaningful choices.' }, rev: { vi: 'Mất cân bằng, lựa chọn sai, bất đồng giá trị.', en: 'Imbalance, misalignment of values.' } },
  { n: 7, vi: 'Cỗ Xe', en: 'The Chariot', up: { vi: 'Ý chí, quyết tâm và chiến thắng nhờ kiểm soát bản thân.', en: 'Willpower, determination, victory.' }, rev: { vi: 'Mất phương hướng, thiếu kiểm soát.', en: 'Lack of direction, loss of control.' } },
  { n: 8, vi: 'Sức Mạnh', en: 'Strength', up: { vi: 'Can đảm, kiên nhẫn, sức mạnh mềm mỏng từ bên trong.', en: 'Courage, patience, inner strength.' }, rev: { vi: 'Tự ti, nóng nảy, nghi ngờ chính mình.', en: 'Self-doubt, weakness, raw emotion.' } },
  { n: 9, vi: 'Ẩn Sĩ', en: 'The Hermit', up: { vi: 'Chiêm nghiệm, tìm kiếm câu trả lời bên trong, rút lui để trưởng thành.', en: 'Introspection, solitude, inner guidance.' }, rev: { vi: 'Cô lập quá mức, trốn tránh.', en: 'Isolation, loneliness, withdrawal.' } },
  { n: 10, vi: 'Bánh Xe Số Phận', en: 'Wheel of Fortune', up: { vi: 'Vận may xoay chuyển, chu kỳ mới, bước ngoặt bất ngờ.', en: 'Change, cycles, good luck, destiny.' }, rev: { vi: 'Vận rủi tạm thời, cưỡng lại thay đổi.', en: 'Bad luck, resisting change.' } },
  { n: 11, vi: 'Công Lý', en: 'Justice', up: { vi: 'Công bằng, sự thật, nhân quả và quyết định sáng suốt.', en: 'Fairness, truth, cause and effect.' }, rev: { vi: 'Bất công, né tránh trách nhiệm.', en: 'Unfairness, dishonesty, avoidance.' } },
  { n: 12, vi: 'Người Treo Ngược', en: 'The Hanged Man', up: { vi: 'Tạm dừng, nhìn vấn đề từ góc nhìn mới, buông bỏ.', en: 'Pause, surrender, new perspective.' }, rev: { vi: 'Trì hoãn vô ích, hy sinh không đáng.', en: 'Stalling, needless sacrifice.' } },
  { n: 13, vi: 'Cái Chết', en: 'Death', up: { vi: 'Kết thúc để tái sinh, chuyển hóa sâu sắc.', en: 'Endings, transformation, transition.' }, rev: { vi: 'Sợ thay đổi, níu kéo quá khứ.', en: 'Resistance to change, stagnation.' } },
  { n: 14, vi: 'Tiết Chế', en: 'Temperance', up: { vi: 'Cân bằng, điều độ, kiên nhẫn chữa lành.', en: 'Balance, moderation, patience.' }, rev: { vi: 'Thái quá, mất cân bằng.', en: 'Excess, imbalance.' } },
  { n: 15, vi: 'Ác Quỷ', en: 'The Devil', up: { vi: 'Ràng buộc, cám dỗ, thói quen xấu cần nhận diện.', en: 'Bondage, temptation, addiction.' }, rev: { vi: 'Giải thoát, phá vỡ xiềng xích.', en: 'Release, breaking free.' } },
  { n: 16, vi: 'Tòa Tháp', en: 'The Tower', up: { vi: 'Biến cố đột ngột phá vỡ điều giả tạo, thức tỉnh.', en: 'Sudden upheaval, revelation.' }, rev: { vi: 'Né tránh khủng hoảng, thay đổi từ bên trong.', en: 'Averting disaster, internal change.' } },
  { n: 17, vi: 'Ngôi Sao', en: 'The Star', up: { vi: 'Hy vọng, chữa lành, niềm tin vào tương lai.', en: 'Hope, renewal, inspiration.' }, rev: { vi: 'Mất niềm tin, chán nản.', en: 'Despair, disconnection.' } },
  { n: 18, vi: 'Mặt Trăng', en: 'The Moon', up: { vi: 'Ảo tưởng, nỗi sợ, tiềm thức – mọi thứ chưa rõ ràng.', en: 'Illusion, fear, the subconscious.' }, rev: { vi: 'Sự thật dần sáng tỏ, vượt qua sợ hãi.', en: 'Release of fear, truth revealed.' } },
  { n: 19, vi: 'Mặt Trời', en: 'The Sun', up: { vi: 'Thành công, niềm vui, năng lượng tích cực rực rỡ.', en: 'Success, joy, vitality.' }, rev: { vi: 'Niềm vui bị trì hoãn, lạc quan quá mức.', en: 'Temporary sadness, over-optimism.' } },
  { n: 20, vi: 'Phán Xét', en: 'Judgement', up: { vi: 'Thức tỉnh, đánh giá lại, tiếng gọi mới.', en: 'Rebirth, inner calling, absolution.' }, rev: { vi: 'Tự phán xét khắt khe, bỏ lỡ cơ hội.', en: 'Self-doubt, ignoring the call.' } },
  { n: 21, vi: 'Thế Giới', en: 'The World', up: { vi: 'Hoàn thành, viên mãn, kết thúc một chu kỳ trọn vẹn.', en: 'Completion, accomplishment, travel.' }, rev: { vi: 'Còn dang dở, thiếu khép lại.', en: 'Incompletion, lack of closure.' } }
];

const SUITS = [
  { id: 'wands', vi: 'Gậy', en: 'Wands', symbol: '🔥' },
  { id: 'cups', vi: 'Cốc', en: 'Cups', symbol: '💧' },
  { id: 'swords', vi: 'Kiếm', en: 'Swords', symbol: '⚔️' },
  { id: 'pentacles', vi: 'Tiền', en: 'Pentacles', symbol: '🪙' }
];

const RANKS = [
  { id: 1, vi: 'Át', en: 'Ace' }, { id: 2, vi: 'Hai', en: 'Two' }, { id: 3, vi: 'Ba', en: 'Three' }, { id: 4, vi: 'Bốn', en: 'Four' },
  { id: 5, vi: 'Năm', en: 'Five' }, { id: 6, vi: 'Sáu', en: 'Six' }, { id: 7, vi: 'Bảy', en: 'Seven' }, { id: 8, vi: 'Tám', en: 'Eight' },
  { id: 9, vi: 'Chín', en: 'Nine' }, { id: 10, vi: 'Mười', en: 'Ten' }, { id: 11, vi: 'Tiểu Đồng', en: 'Page' }, { id: 12, vi: 'Hiệp Sĩ', en: 'Knight' },
  { id: 13, vi: 'Hoàng Hậu', en: 'Queen' }, { id: 14, vi: 'Vua', en: 'King' }
];

// 56 lá Ẩn Phụ. Nguồn: A. E. Waite, "The Pictorial Key to the Tarot" (1911, đã thuộc phạm vi công cộng), Part III §2
// "The Lesser Arcana" – mục Divinatory Meanings (xuôi) và Reversed (ngược), có dựa vào phần tả tranh của từng lá.
// Riêng Hai Cốc: §2 không ghi nghĩa ngược nên lấy ở §4 "Some Additional Meanings" ("Reversed: Passion").
// Bản tiếng Việt là bản dịch ý, rút gọn của trang này; bản tiếng Anh rút gọn từ nguyên văn Waite. Lá triều đình bỏ chi
// tiết màu da/tóc ("dark", "fair") và quy ước "Querent" của Waite; chỗ Waite nêu nhiều cách đọc trái nhau thì giữ nghĩa
// chính hoặc nghĩa theo tranh. Không chép từ trang tarot hiện đại nào.
// Mỗi lá: [xuôi vi, ngược vi, xuôi en, ngược en]; khóa là số lá (11 Tiểu Đồng, 12 Hiệp Sĩ, 13 Hoàng Hậu, 14 Vua).
export const MINORS = {
  wands: {
    1: ['Sáng tạo, phát minh, khởi nghiệp: nguồn sức sống và điểm bắt đầu của một việc mới; cũng có thể là sự ra đời, gia đình, hoặc tiền bạc, gia tài.', 'Sa sút, suy tàn, đổ vỡ; một niềm vui bị che mờ.', 'Creation, invention, enterprise; a beginning, source or birth – the starting point of an undertaking. Also money, fortune, inheritance.', 'Fall, decadence, ruin; also a certain clouded joy.'],
    2: ['Giàu sang, quyền thế trong tay mà lòng vẫn buồn bực, không thỏa – như người đứng trên thành nhìn ra cơ nghiệp của mình mà thấy trống trải.', 'Bất ngờ, kinh ngạc, xúc động mạnh; cũng có thể là rắc rối, lo sợ.', 'Riches, fortune and magnificence, yet with sadness and discontent – a lord surveying his domain who finds no joy in it.', 'Surprise, wonder, enchantment, emotion; also trouble and fear.'],
    3: ['Thế đã vững, việc làm ăn đang tiến: nỗ lực, buôn bán, khám phá – thuyền hàng đã ra khơi; có người đủ năng lực sẵn lòng hợp tác.', 'Rắc rối chấm dứt; khó khăn, vất vả và thất vọng tạm lắng.', 'Established strength, enterprise, trade and discovery – the ships are already at sea; able co-operation in business.', 'The end of troubles; adversity, toil and disappointment cease.'],
    4: ['Bến bình yên: nghỉ ngơi, hòa thuận, sung túc như ngày mùa ở quê; công việc đã có thành quả, đáng ăn mừng.', 'Nghĩa gần như không đổi: thịnh vượng, thêm của, hạnh phúc, thêm phần tươi đẹp.', 'A haven of refuge: repose, concord, harmony, prosperity and peace, like a harvest home; the work is complete.', 'The meaning is unchanged: prosperity, increase, happiness, beauty.'],
    5: ['Cạnh tranh, giằng co như một trận đánh tập: cuộc vật lộn mưu sinh, chạy theo tiền tài, danh lợi.', 'Kiện tụng, tranh chấp, mánh khóe, mâu thuẫn.', 'Mimic warfare: strenuous competition and the struggle for riches and fortune – the battle of life.', 'Litigation, disputes, trickery, contradiction.'],
    6: ['Chiến thắng, tin vui lớn; điều mong đợi đã thành, hy vọng được đền đáp.', 'Lo sợ như kẻ địch đã tới cửa; bị phản bội, bất trung; mọi việc bị hoãn chưa biết đến bao giờ.', 'A victor triumphing; great news; expectation crowned with its own desire.', 'Apprehension, as of an enemy at the gate; treachery, disloyalty; indefinite delay.'],
    7: ['Can đảm giữ vững chỗ đứng trước nhiều đối thủ: tranh luận, thương lượng, cạnh tranh – và bạn đang ở thế cao hơn nên có thể thắng.', 'Bối rối, lúng túng, lo âu; lời nhắc đừng do dự.', 'Valour: one holds the high ground against many. Debate, negotiation, competition – and success, since the defender has the vantage point.', 'Perplexity, embarrassment, anxiety; a caution against indecision.'],
    8: ['Mọi việc chuyển động nhanh: tin đến như người đưa thư hỏa tốc, khẩn trương, nhiều hy vọng, sắp tới đích tốt đẹp; cũng là mũi tên tình yêu.', 'Mũi tên ghen tuông: bất hòa nội bộ, cắn rứt lương tâm, cãi vã; với người đã có gia đình là lục đục trong nhà.', 'Swift activity: news like an express messenger, great haste and great hope, speed toward a happy end; also the arrows of love.', 'Arrows of jealousy: internal dispute, pangs of conscience, quarrels; domestic disputes for married people.'],
    9: ['Sức mạnh khi bị đối đầu: đứng thủ thế, sẵn sàng đón đòn và đủ sức chống trả; kèm theo là chờ đợi, trì hoãn, tạm gác.', 'Trở ngại, nghịch cảnh, tai họa.', 'Strength in opposition: braced and ready, meeting any attack boldly; with it, delay, suspension, adjournment.', 'Obstacles, adversity, calamity.'],
    10: ['Gánh nặng đè vai: áp lực, quá tải – kể cả khi đó là gánh nặng của chính thành công, tiền bạc; đôi khi là sự giả dối, che đậy.', 'Trái ngược, khó khăn, mưu mô.', 'Oppression: a heavy burden, even when it is the weight of success and gain; also false-seeming and disguise.', 'Contrarieties, difficulties, intrigues.'],
    11: ['Người trẻ trung thành mang tin tới: sứ giả, người đưa thư, người tình; tin lạ hoặc tin về gia đình, lời chứng có lợi.', 'Chuyện kể, lời loan báo, tin xấu; thiếu quyết đoán và hay thay đổi.', 'A faithful young messenger, envoy or lover; strange tidings or family news; favourable testimony.', 'Anecdotes, announcements, bad news; indecision and instability.'],
    12: ['Lên đường, đi xa, rời bỏ nơi cũ; chuyển nhà, di cư – tâm thế hăng hái, vội vàng.', 'Đứt gãy, chia rẽ, gián đoạn, bất hòa.', 'Departure, absence, flight, emigration; a change of residence, made in a hasty mood.', 'Rupture, division, interruption, discord.'],
    13: ['Người phụ nữ thân thiện, nồng hậu, chung thủy và đáng trọng; biết giữ của, làm ăn có phần thành công.', 'Vẫn tốt bụng, tằn tiện, sẵn lòng giúp đỡ; nhưng cũng có thể là chống đối, ghen tuông, thậm chí dối trá, không chung thủy.', 'A friendly, warm, loving and honourable woman; a love of money, some success in business.', 'Good, thrifty, obliging; but in some positions opposition, jealousy, even deceit and infidelity.'],
    14: ['Người đàn ông nhiệt huyết, cao thượng, thân thiện, trung thực và tận tâm; có thể có tin về một khoản thừa hưởng bất ngờ.', 'Tốt nhưng nghiêm khắc; khắt khe mà vẫn bao dung.', 'An ardent, noble, friendly man, honest and conscientious; perhaps news of an unexpected inheritance.', 'Good but severe; austere, yet tolerant.']
  },
  cups: {
    1: ['Trái tim chân thật: niềm vui, mãn nguyện, mái ấm, sự nuôi dưỡng, đầy đủ và sinh sôi.', 'Trái tim giả dối: đổi thay, bất ổn, đảo lộn.', 'The house of the true heart: joy, contentment, home, nourishment, abundance, fertility.', 'The house of the false heart: change, instability, upheaval.'],
    2: ['Tình yêu, tình bạn, sự đồng điệu và gắn kết giữa hai người; hòa hợp, cảm thông.', 'Đam mê, cảm xúc nồng nhiệt.', 'Love, passion, friendship, affinity, union, concord, sympathy.', 'Passion.'],
    3: ['Mọi việc kết thúc tốt đẹp trong đủ đầy và vui vẻ: thành công, viên mãn, được an ủi, chữa lành – đáng nâng ly chúc mừng.', 'Việc được giải quyết nhanh, xong xuôi; nhưng cũng là ăn chơi quá đà, sa vào hưởng thụ.', 'A matter concluded in plenty and merriment: happy issue, victory, fulfilment, solace, healing.', 'Swift completion, an end; also excess in physical enjoyment and sensual pleasure.'],
    4: ['Chán chường, ngán ngẩm, bực dọc vô cớ; đã quá đủ đầy nên chẳng thấy vui, kể cả khi có thứ mới được đưa tới.', 'Điều mới mẻ, điềm báo, bài học mới, mối quan hệ mới.', 'Weariness, disgust, aversion, imaginary vexations – satiety; even a new offer brings no consolation.', 'Novelty, presage, new instruction, new relationships.'],
    5: ['Mất mát nhưng vẫn còn lại một phần: ba chén đổ, hai chén vẫn đứng; được thừa hưởng mà không như mong đợi, niềm vui xen lẫn cay đắng.', 'Tin tức, liên minh, họ hàng thân thích, sự trở về; cũng có thể là những dự định không thật.', 'Loss, but something remains: three cups spilled, two still stand; an inheritance below expectations; joy mixed with bitterness.', 'News, alliances, kinship, ancestry, a return; also false projects.'],
    6: ['Kỷ niệm và quá khứ: nhớ về tuổi thơ, niềm vui đến từ những điều đã qua.', 'Hướng về tương lai: đổi mới, điều sắp xảy ra.', 'The past and its memories – looking back on childhood; happiness that comes from what has gone.', 'The future, renewal, what will soon come to pass.'],
    7: ['Ảo ảnh và mộng tưởng: nhiều điều hấp dẫn hiện ra trong trí tưởng tượng nhưng chưa có gì bền vững, thực chất.', 'Ý muốn, ý chí, quyết tâm, một kế hoạch cụ thể.', 'Fairy favours, imagination, images in the mirror of contemplation – some attainment, but nothing permanent or substantial.', 'Desire, will, determination, a project.'],
    8: ['Quay lưng rời bỏ điều từng gắn bó: một việc đang lụi dần, hoặc thứ tưởng quan trọng hóa ra không đáng bao nhiêu.', 'Niềm vui lớn, hạnh phúc, tiệc tùng.', 'Walking away from what once mattered: a matter in decline, or something thought important that proves slight.', 'Great joy, happiness, feasting.'],
    9: ['Mãn nguyện, khỏe khoắn, sung túc; thành công, có lợi thế – điều bạn hỏi có thể được như ý.', 'Sự thật, lòng trung thành, tự do; nhưng cũng có cách đọc là sai sót, chưa hoàn hảo.', 'Contentment, physical well-being, victory, success, advantage; satisfaction for the one asking.', 'Truth, loyalty, liberty; other readings give mistakes and imperfections.'],
    10: ['Hạnh phúc trọn vẹn: lòng thanh thản, gia đình êm ấm, tình yêu và tình bạn viên mãn.', 'Bình yên giả tạo; phẫn nộ, bạo lực.', 'Contentment and rest of the whole heart; the perfection of human love and friendship; a happy home.', 'Repose of the false heart; indignation, violence.'],
    11: ['Người trẻ chăm chỉ, ham học, sẵn lòng giúp đỡ; tin tức, lời nhắn; suy ngẫm, ý tưởng dần thành hình.', 'Sở thích, sự quyến luyến; nhưng cũng có thể là quyến rũ, lừa gạt, mánh khóe.', 'A studious, helpful young person; news or a message; reflection and meditation – ideas taking form.', 'Taste, inclination, attachment; also seduction, deception, artifice.'],
    12: ['Có người hoặc tin tới gần: lời đề nghị, lời mời, sự tán tỉnh, một bước tiến nhẹ nhàng.', 'Mánh khóe, xảo quyệt, lừa đảo, hai mặt.', 'Arrival, approach – sometimes a messenger; advances, a proposition, an invitation.', 'Trickery, artifice, swindling, duplicity, fraud.'],
    13: ['Người phụ nữ tốt, chân thành, tận tụy, giàu trực giác và lòng yêu thương; thành công, hạnh phúc, đức hạnh.', 'Các cách đọc khác nhau: vẫn là người tốt, hoặc người nổi bật nhưng không đáng tin; thói xấu, mất danh dự.', 'A good, honest, devoted woman with loving intelligence and the gift of vision; success, happiness, wisdom, virtue.', 'Accounts vary: a good woman, or a distinguished one not to be trusted; vice, dishonour.'],
    14: ['Người đàn ông có trách nhiệm, công tâm, sẵn lòng giúp bạn – thường làm kinh doanh, luật hay nghiên cứu; trí tuệ sáng tạo, nghệ thuật và khoa học.', 'Kẻ gian dối, hai mặt; bất công, bê bối, bóc lột và tổn thất đáng kể.', 'A responsible man of business, law or learning, willing to help; equity, art and science, creative intelligence.', 'A dishonest, double-dealing man; roguery, injustice, scandal, considerable loss.']
  },
  swords: {
    1: ['Chiến thắng nhờ sức mạnh: mọi thứ đều ở mức cực độ, cả trong yêu lẫn ghét.', 'Vẫn là sức mạnh ấy nhưng dẫn tới hậu quả tai hại; theo cách đọc khác: thụ thai, sinh nở, tăng thêm.', 'Triumph, conquest, the triumph of force; everything in excess – great force in love as in hatred.', 'The same force, but with disastrous results; another account: conception, childbirth, increase.'],
    2: ['Thế cân bằng mong manh: hòa hoãn trong khi vẫn thủ kiếm; can đảm, tình bạn, sự gắn bó – nhưng sự êm ả này cần dè dặt.', 'Mạo danh, dối trá, hai mặt, bất trung.', 'Balance and conformity; courage, friendship, concord while still armed; also affection – a harmony to be read with caution.', 'Imposture, falsehood, duplicity, disloyalty.'],
    3: ['Trái tim bị ba lưỡi kiếm xuyên qua: đau lòng, chia ly, xa cách, rạn vỡ, tan tác.', 'Rối trí, lầm lạc, mất mát, xao lãng, hỗn loạn.', 'A heart pierced by three swords: heartbreak, absence, division, rupture, dispersion.', 'Mental alienation, error, loss, distraction, disorder, confusion.'],
    4: ['Rút lui, tĩnh dưỡng, ở một mình như ẩn sĩ; tạm dừng để hồi sức nhưng vẫn cảnh giác; đôi khi là xa xứ.', 'Quản lý khôn ngoan, thận trọng, tiết kiệm (có khi thành keo kiệt), lo xa.', 'Vigilance, retreat, solitude, a hermit’s repose; also exile.', 'Wise administration, circumspection, economy – even avarice; precaution.'],
    5: ['Kẻ thắng ngạo mạn, người thua tủi nhục: sa sút, đổ vỡ, bị tước bỏ, ô danh, mất mát.', 'Vẫn như chiều xuôi: mất mát, ô danh; thêm nghĩa tang lễ.', 'A disdainful victor and dejected losers: degradation, destruction, revocation, infamy, dishonour, loss.', 'The same; also burial and funeral rites.'],
    6: ['Một chuyến đi, nhất là đường thủy, êm và vừa sức; con đường, lối đi, người được phái đi, một cách xoay xở.', 'Tuyên bố, thú nhận, công khai; có cách đọc là lời tỏ tình.', 'A journey by water on a smooth course; a route, an envoy, an expedient.', 'Declaration, confession, publicity; one account says a proposal of love.'],
    7: ['Một mưu tính, một nỗ lực lén lút: có mong muốn, hy vọng, tự tin, nhưng kế hoạch có thể thất bại và gây cãi vã, phiền toái.', 'Lời khuyên tốt, sự chỉ dẫn; nhưng cũng có thể là lời vu khống, nói lung tung.', 'A design or attempt; wish, hope, confidence – but also quarrelling, a plan that may fail, annoyance.', 'Good advice, counsel, instruction; also slander and babbling.'],
    8: ['Bị trói buộc, bịt mắt – nhưng chỉ tạm thời: tin xấu, buồn bực, khủng hoảng, bị chỉ trích, có sức mà không thi triển được; cũng có thể là ốm đau.', 'Bất an, khó khăn, bị chống đối; tai nạn, phản bội, điều không lường trước.', 'Bound and blindfolded, though only for a time: bad news, crisis, censure, power held in check, conflict, calumny; also sickness.', 'Disquiet, difficulty, opposition, accident, treachery; the unforeseen.'],
    9: ['Ngồi bật dậy trên giường than khóc: buồn đau tột cùng, mất mát lớn, thất bại, hỏng việc, bị lừa dối, thất vọng, tuyệt vọng.', 'Cảm giác bị giam hãm, nghi ngờ, ngờ vực, nỗi sợ có cơ sở, xấu hổ.', 'Lamentation and utter desolation: failure, miscarriage, delay, deception, disappointment, despair.', 'Imprisonment, suspicion, doubt, reasonable fear, shame.'],
    10: ['Chạm đáy: đau đớn, khổ sở, nước mắt, buồn bã, hoang tàn.', 'Có lợi, có lời, thành công, được ưu ái – nhưng không bền; cũng là quyền lực, uy thế.', 'Rock bottom: pain, affliction, tears, sadness, desolation.', 'Advantage, profit, success, favour – none of it lasting; also power and authority.'],
    11: ['Cảnh giác, quan sát, dò xét, kiểm tra; người làm việc giám sát hay thu thập tin tức.', 'Mặt xấu của những phẩm chất ấy (rình mò, soi mói); bị bất ngờ, không kịp chuẩn bị; có thể ốm đau.', 'Vigilance, overseeing, secret service, spying, examination.', 'The worse side of these qualities; the unforeseen, being unprepared; sickness is also suggested.'],
    12: ['Lao lên phía trước: tài giỏi, dũng cảm, quyết liệt; nhưng cũng là thù địch, nóng giận, xung đột và đổ vỡ.', 'Thiếu thận trọng, kém năng lực, phung phí.', 'Charging ahead: skill, bravery, capacity, defence – but also enmity, wrath, war, opposition, ruin.', 'Imprudence, incapacity, extravagance.'],
    13: ['Người phụ nữ nghiêm nghị đã từng trải nỗi buồn: cô quạnh, vắng bóng người thân, tang chế, thiếu thốn, chia ly.', 'Ác ý, cố chấp, mánh khóe, giả đoan trang, dối trá.', 'A severe woman acquainted with sorrow: sadness, widowhood, absence, mourning, privation, separation.', 'Malice, bigotry, artifice, prudery, deceit.'],
    14: ['Quyền phán xét: quyền lực, mệnh lệnh, uy thế, trí tuệ sắc bén, luật pháp, chức vụ nhà nước.', 'Tàn nhẫn, ngang ngược, độc ác, phản trắc, ý đồ xấu.', 'Judgement and all it implies: power, command, authority, militant intelligence, law, offices of state.', 'Cruelty, perversity, barbarity, perfidy, evil intention.']
  },
  pentacles: {
    1: ['Mãn nguyện trọn vẹn, hạnh phúc, sung sướng; tin đến nhanh; vàng bạc, của cải.', 'Mặt trái của giàu sang; tin xấu; vẫn có của cải lớn nhưng chưa chắc đem lại điều tốt cho người giữ nó.', 'Perfect contentment, happiness, ecstasy; swift news; gold.', 'The evil side of wealth, bad news; great riches that may not benefit their owner.'],
    2: ['Vừa vui chơi vừa tung hứng hai việc: niềm vui, giải trí; nhưng cũng là tin nhắn, thư từ, trở ngại, xáo trộn, rối ren.', 'Vui gượng, giả vờ vui vẻ; giấy tờ, thư từ, chữ viết, hối phiếu.', 'Dancing while juggling two coins: gaiety and recreation; but also written news, obstacles, agitation, embroilment.', 'Enforced gaiety, simulated enjoyment; handwriting, letters, bills of exchange.'],
    3: ['Tay nghề được ghi nhận: nghề nghiệp, lao động lành nghề; danh tiếng, vinh dự.', 'Tầm thường, ấu trĩ, nhỏ nhen, yếu kém – trong công việc và cả những việc khác.', 'Trade and skilled labour that earns recognition; renown and glory.', 'Mediocrity in work and otherwise; puerility, pettiness, weakness.'],
    4: ['Giữ chặt những gì mình có: tài sản chắc chắn, của để dành, quà tặng, thừa kế.', 'Treo lơ lửng, chậm trễ, bị cản trở.', 'Holding on to what one has: secure possessions, a gift, legacy, inheritance.', 'Suspense, delay, opposition.'],
    5: ['Khó khăn vật chất: túng thiếu, cơ cực như hai người ăn xin đi trong bão tuyết ngang qua khung cửa sáng đèn.', 'Lộn xộn, hỗn loạn, đổ nát, bất hòa, phung phí.', 'Material trouble above all – destitution, like two beggars in the snow passing a lighted window.', 'Disorder, chaos, ruin, discord, profligacy.'],
    6: ['Cho và nhận: quà tặng, sự giúp đỡ, được đền đáp; thịnh vượng ngay lúc này – đây là thời điểm thuận.', 'Ham muốn, tham lam, đố kỵ, ghen tuông, ảo tưởng.', 'Giving and receiving: presents, gifts, gratification; present prosperity – now is the time.', 'Desire, greed, envy, jealousy, illusion.'],
    7: ['Ngắm nhìn thành quả đang lớn dần: chuyện tiền bạc, làm ăn, trao đổi; có cách đọc là cãi cọ, có cách đọc là ngây thơ, khéo léo.', 'Đáng lo về một khoản tiền định cho vay.', 'Contemplating growing treasure: mainly money, business, barter; other readings give quarrels, or innocence and ingenuity.', 'Cause for anxiety about money one may be asked to lend.'],
    8: ['Chăm chỉ rèn nghề: việc làm, đơn đặt hàng, tay nghề trong nghề và trong kinh doanh, có lẽ còn ở giai đoạn học việc.', 'Tham vọng tan biến, phù phiếm, hám lợi, bóc lột, cho vay nặng lãi; tài khéo dùng vào mưu mẹo.', 'Work, employment, commission, craftsmanship – skill in craft and business, perhaps still at the apprentice stage.', 'Voided ambition, vanity, greed, exaction, usury; skill turned to cunning and intrigue.'],
    9: ['Sung túc và tự chủ trong khu vườn của mình: khôn ngoan, an toàn, thành công, chắc chắn, sáng suốt.', 'Gian manh, lừa lọc, dự định đổ bể, bội tín.', 'Plenty and self-possession in one’s own garden: prudence, safety, success, certainty, discernment.', 'Roguery, deception, a voided project, bad faith.'],
    10: ['Của cải và gia đình: tài sản, chuyện dòng họ, gia phả, nếp nhà nhiều thế hệ.', 'May rủi, mất mát, trộm cắp, cờ bạc; đôi khi là quà tặng, của hồi môn, lương hưu.', 'Gain and riches; family matters, records, lineage, the family home.', 'Chance, loss, robbery, games of hazard; sometimes a gift, dowry or pension.'],
    11: ['Người trẻ chuyên tâm học hỏi: chăm chỉ, học hành, suy ngẫm; tin tức và người mang tin; sự quản lý.', 'Hoang phí, phóng túng, xa hoa; tin không vui.', 'A young person absorbed in study: application, scholarship, reflection; news and its bearer; management.', 'Prodigality, dissipation, luxury; unfavourable news.'],
    12: ['Chậm mà chắc: hữu ích, đáng tin, có trách nhiệm, ngay thẳng trong việc thường ngày.', 'Ì ạch, lười nhác, trì trệ; thờ ơ, nản chí, cẩu thả.', 'Slow and steady: usefulness, reliability, responsibility, rectitude in ordinary affairs.', 'Inertia, idleness, stagnation; placidity, discouragement, carelessness.'],
    13: ['Người phụ nữ rộng lượng, chín chắn: sung túc, hào phóng, an toàn, tự do.', 'Điều xấu, nghi kỵ, lo lắng treo lơ lửng, sợ hãi, mất lòng tin.', 'A great-souled, serious woman: opulence, generosity, magnificence, security, liberty.', 'Evil, suspicion, suspense, fear, mistrust.'],
    14: ['Người đàn ông vững vàng, thực tế, biết biến ý tưởng thành của cải: giỏi làm ăn, có đầu óc tính toán, thành công.', 'Thói xấu, yếu đuối, sa đọa, tham nhũng, nguy hiểm.', 'A steady, practical man of business who turns ideas into results; a head for figures; success on these paths.', 'Vice, weakness, perversity, corruption, peril.']
  }
};

export function buildDeck() {
  const deck = MAJORS.map((m) => ({
    id: `major-${m.n}`,
    arcana: 'major',
    number: m.n,
    name: { vi: m.vi, en: m.en },
    symbol: '✶',
    upright: m.up,
    reversed: m.rev
  }));
  for (const s of SUITS) {
    for (const r of RANKS) {
      const [upVi, revVi, upEn, revEn] = MINORS[s.id][r.id];
      deck.push({
        id: `${s.id}-${r.id}`,
        arcana: 'minor',
        suit: s.id,
        number: r.id,
        name: { vi: `${r.vi} ${s.vi}`, en: `${r.en} of ${s.en}` },
        symbol: s.symbol,
        upright: { vi: upVi, en: upEn },
        reversed: { vi: revVi, en: revEn }
      });
    }
  }
  return deck;
}

function randomInt(max) {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const SPREADS = {
  one: { vi: ['Thông điệp hôm nay'], en: ['Message of the day'] },
  three: { vi: ['Quá khứ', 'Hiện tại', 'Tương lai'], en: ['Past', 'Present', 'Future'] },
  love: { vi: ['Bạn', 'Đối phương', 'Mối quan hệ'], en: ['You', 'Partner', 'Relationship'] },
  career: { vi: ['Tình hình hiện tại', 'Thử thách', 'Lời khuyên', 'Kết quả'], en: ['Situation', 'Challenge', 'Advice', 'Outcome'] }
};

export function drawSpread(spread = 'three') {
  const positions = SPREADS[spread] || SPREADS.three;
  const deck = shuffle(buildDeck());
  return positions.vi.map((_, i) => {
    const card = deck[i];
    const reversed = randomInt(100) < 30;
    return { position: { vi: positions.vi[i], en: positions.en[i] }, card, reversed };
  });
}

// Link chia sẻ: ?s=three&c=swords-3r,cups-1,major-16 ('r' = lá ngược). Câu hỏi không bao giờ được đưa vào link.
export function encodeSpread(spread, draw) {
  return { s: spread, c: draw.map((d) => `${d.card.id}${d.reversed ? 'r' : ''}`).join(',') };
}

/** Dựng lại trải bài từ link chia sẻ; trả về null nếu kiểu trải, mã lá, số lá sai hoặc có lá trùng. */
export function decodeSpread(spread, cards) {
  if (typeof spread !== 'string' || typeof cards !== 'string' || !Object.prototype.hasOwnProperty.call(SPREADS, spread)) return null;
  const positions = SPREADS[spread];
  const parts = cards.split(',');
  if (parts.length !== positions.vi.length) return null;
  const deck = new Map(buildDeck().map((c) => [c.id, c]));
  const seen = new Set();
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    const m = /^([a-z]+-\d{1,2})(r?)$/.exec(parts[i]);
    if (!m || !deck.has(m[1]) || seen.has(m[1])) return null;
    seen.add(m[1]);
    out.push({ position: { vi: positions.vi[i], en: positions.en[i] }, card: deck.get(m[1]), reversed: m[2] === 'r' });
  }
  return out;
}

