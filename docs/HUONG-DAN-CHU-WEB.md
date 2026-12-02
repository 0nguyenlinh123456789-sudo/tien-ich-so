# Hướng dẫn cho chủ web — chỉ những việc Claude không làm thay được

Mỗi việc ghi rõ thời gian và từng cú bấm. Làm theo thứ tự. Việc nào cần dán kết quả, chỉ cần **dán vào chat cho Claude**, Claude sẽ điền vào code và đưa lên web.

Web: https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev

---

## Việc 1 — Nhờ Google đọc 10 trang quan trọng (5–10 phút/ngày, làm 2 ngày)

Google mới đọc web đúng 1 lần (31/10/2026). Bước này gọi Google vào đọc ngay.

1. Mở https://search.google.com/search-console bằng Gmail đã dùng để thêm web.
2. Góc trên bên trái, chọn web `tien-ich-so.0-nguyenlinh123-456-789.workers.dev`.
3. Bấm vào ô tìm kiếm trên cùng (chữ *"Kiểm tra mọi URL…"*), dán **URL số 1** bên dưới, bấm Enter.
4. Đợi khoảng 1 phút → bấm **YÊU CẦU LẬP CHỈ MỤC** (*Request indexing*) → đợi chạy xong → bấm **Đóng**.
5. Lặp lại bước 3–4 với các URL tiếp theo. Google cho khoảng 10 URL/ngày; khi báo *"Đã vượt hạn mức"* thì để mai làm tiếp.

**Ngày 1:**
```
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/dia-chi-sau-sap-nhap
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-ho-chi-minh
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-ha-noi
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-hai-phong
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-da-nang
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-can-tho
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-dong-nai
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/tai-chinh/quyet-toan-thue-tncn
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/tai-chinh/tinh-thue-ho-kinh-doanh
```

**Ngày 2** (các tỉnh có nhiều người tìm "địa chỉ mới sau sáp nhập"):
```
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-nghe-an
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-hung-yen
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-an-giang
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-tay-ninh
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-ca-mau
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-ninh-binh
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-bac-ninh
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-thanh-hoa
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-phu-tho
https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-dak-lak
```

---

## Việc 2 — Thêm web vào Bing (5 phút, làm 1 lần)

Bing cấp kết quả cho cả DuckDuckGo, Yahoo và ChatGPT Search. Web đã tự báo trang mới cho Bing mỗi ngày, chỉ thiếu bước đăng ký.

1. Mở https://www.bing.com/webmasters → **Sign in** → chọn **Google** → đăng nhập đúng Gmail ở Việc 1.
2. Màn hình *"Add your site"*: ở ô **Import your sites from GSC**, bấm **Import**.
3. Bấm **Continue** → **Allow / Cho phép**.
4. Tích chọn web `tien-ich-so…workers.dev` → **Import**. Xong (sitemap tự được nhập).

---

## Việc 3 — Chia sẻ đúng chỗ người cần (10 phút/tuần)

Link thật từ người thật là tín hiệu mạnh nhất để Google tin web mới. Mỗi tuần đăng **1–2 bài vào nhóm Facebook/Zalo của khu phố, chung cư, tỉnh** (đừng đăng hàng loạt cùng lúc, dễ bị coi là spam). Khi có người hỏi "phường mình giờ tên gì" trong nhóm, trả lời kèm link tỉnh tương ứng.

**Bài mẫu 1 — nhóm TP.HCM, Bình Dương, Vũng Tàu** (copy nguyên văn):
> 📍 Phường cũ của mình giờ tên gì? Mình gom đủ 168 phường, xã mới của TP.HCM (gồm cả Bình Dương, Bà Rịa – Vũng Tàu cũ) vào 1 trang, ghi rõ phường nào bị chia cho 2–3 phường mới. Gõ tên phường cũ, không dấu cũng được, là ra phường mới và chép luôn địa chỉ mới để ghi giấy tờ, đơn hàng. Miễn phí, không cần đăng ký:
> https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-ho-chi-minh

**Bài mẫu 2 — nhóm Hà Nội:**
> Ai còn lẫn tên phường mới sau sáp nhập thì tra ở đây nhé: đủ 126 phường, xã mới của Hà Nội, mỗi phường ghi rõ gồm những phường cũ nào (vd Hàng Bạc, Hàng Đào… nay là Phường Hoàn Kiếm). Gõ tên cũ là ra tên mới + địa chỉ mới:
> https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/phuong-xa-moi-sau-sap-nhap-ha-noi

**Bài mẫu 3 — nhóm tỉnh khác** (đổi tên tỉnh và link theo danh sách ở trang tra cứu):
> Tra nhanh xã, phường cũ của mình nay thuộc xã, phường nào sau sáp nhập (đủ 10.035 xã, phường cũ cả nước, có cả xã bị chia). Gõ không dấu được, chép luôn địa chỉ mới:
> https://tien-ich-so.0-nguyenlinh123-456-789.workers.dev/doi-song/dia-chi-sau-sap-nhap

---

## Việc 4 — Bật các kênh tiền (mỗi việc 5–10 phút; xong thì dán kết quả cho Claude)

**4a. Hoa hồng Shopee/Lazada (Accesstrade — bạn đã có tài khoản)**

> Từ 02/12/2026 các thẻ gợi ý Shopee / Lazada / Amazon đang **ẩn** trên web vì chưa có mã hoa hồng (web chỉ gắn nhãn "Tài trợ" cho link thật sự có hoa hồng). Làm xong việc này và dán link cho Claude là các thẻ tự hiện lại.

1. Đăng nhập https://pub.accesstrade.vn.
2. Menu **Chiến dịch** → gõ `Shopee` → bấm **Đăng ký** chiến dịch Shopee. Làm tương tự với `Lazada`. Đợi được duyệt (thường 1–3 ngày, có email báo).
3. Khi đã duyệt: menu **Công cụ** → **Deep link** (có nơi ghi *Tạo link sâu*). Chọn chiến dịch Shopee, dán `https://shopee.vn/` vào ô link, bấm **Tạo link**, copy link kết quả. Làm tương tự cho Lazada với `https://www.lazada.vn/`.
4. **Dán 2 link đó vào chat cho Claude.** Claude sẽ gắn cho toàn bộ ~17 ô gợi ý sản phẩm trên web.

**4b. Quảng cáo Adsterra** (nhận web `workers.dev`, duyệt trong ngày)
1. Mở https://adsterra.com → **Sign up** → chọn **Publisher**, điền email, mật khẩu, chọn nhận tiền qua PayPal hoặc chuyển khoản.
2. Vào **Websites** → **Add website** → dán link web → chọn danh mục *Tools/Utilities* → gửi.
3. Khi web được duyệt: bấm **Get code** cho loại **Native Banner** (không chọn Popunder — phá trải nghiệm và bị Google hạ hạng). Copy đoạn mã.
4. **Dán đoạn mã vào chat cho Claude.** Web đã sẵn sàng nhận mã (chính sách bảo mật tự mở cho quảng cáo).

**4c. Zalo và tên chủ tài khoản** (2 phút): gửi cho Claude
- link `https://zalo.me/<số điện thoại của bạn>` (để khách đặt gói 199k/499k liên hệ được),
- tên chủ tài khoản VietinBank in hoa không dấu (hiện dưới mã QR để khách yên tâm chuyển).

**4d. Bật thông báo biến động số dư** trong app VietinBank iPay (Cài đặt → Thông báo) để thấy ngay số điện thoại khách ghi khi mua gói và gọi lại.

---

## Việc 5 — Hai quyết định chỉ bạn chọn được (trả lời Claude 1 câu)

1. **Khoảng 300 trang tự sinh đã đăng** chỉ khác nhau con số (vd "tiền nước TP.HCM 6 người 20 m³"), không ai tìm. Claude đề xuất ẩn chúng khỏi Google (`noindex`) để Google đánh giá web tốt hơn; trang vẫn còn cho người đã có link. Trả lời **"đồng ý ẩn trang mỏng"** nếu muốn làm.
2. **Tên miền riêng**: địa chỉ `workers.dev` dùng chung với rất nhiều web rác nên Google ít tin. Miễn phí: `.eu.org` (chờ duyệt 1–4 tuần, hướng dẫn ở `docs/KIEM-TIEN.md` mục 4). Trả lời **"làm tên miền eu.org"** để Claude hướng dẫn từng bước.

---

## Kiểm tra định kỳ (1 phút/tuần)

Chỉ cần nhắn Claude: **"kiểm tra web"**. Claude sẽ chạy báo cáo Search Console (lượt hiển thị, click, trang đã index) và báo việc cần làm tiếp.
