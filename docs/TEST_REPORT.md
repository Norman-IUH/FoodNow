# Báo cáo kiểm thử FoodNow

## Bản nộp bài · 30/11/2026

- Commit ứng dụng `f37b0ab`. TypeScript, ESLint, 12/12 Node tests, Expo Doctor 21/21 và kiểm tra tương thích dependencies đều qua.
- Playwright mở 15 route. Đăng ký, kiểm tra email sai, đăng nhập lại, danh sách quán, tìm món không dấu, lọc giá, yêu thích và giỏ hàng sau reload đều qua. Xác nhận phản hồi thêm vào giỏ khi bật hiệu ứng. Trang chủ không tràn ngang ở 390×844, 844×390 và 1024×768. Đây là kích thước trình duyệt.
- Playwright chặn phản hồi sau khi server cục bộ lưu đơn. App tự đối chiếu đơn `FN-CE1BC72B` trị giá 54.000đ với đúng một POST. Đã mở lịch sử, chi tiết, mô phỏng chuyển trạng thái và kiểm tra bốn gợi ý đúng cho “cơm dưới 50k”.
- Railway HTTPS trả 30 món, 6 quán và ảnh JPEG. Đăng ký, đăng nhập, tạo đơn, gửi lại cùng mã, đọc lịch sử và chi tiết, đăng xuất đều qua. Đơn thử `FN-17749678` xuất hiện một lần. [Backend](https://foodnow-api-production.up.railway.app/api/foods)
- Người dùng xác nhận bản trước chạy ổn định trên Android thật. Đợt này chưa cài lại bản nộp trên thiết bị thật.
- Expo Preview FINISHED từ commit `f37b0ab`. Tải được tệp APK trực tiếp, xác nhận tính toàn vẹn ZIP, khối chữ ký và URL API Railway. [Bản build](https://expo.dev/accounts/n0rman/projects/foodnow/builds/6ee7ecdd-8062-46c0-9896-745fd946e24a)
- npm audit còn 8 mục moderate và 3 mục high. Các mục high thuộc chuỗi phụ thuộc Expo Router, query-string và decode-uri-component.
- Dọn `.expo/` (cache Expo), `.playwright-cli/` (log và snapshot tạm) và `dist/` (bản export cũ). Dung lượng toàn thư mục từ 476.036.230 xuống 469.734.373 byte tại thời điểm dọn, gồm khoảng 467 MB dependencies cài tại máy. Các công cụ có thể tạo lại cache khi chạy kiểm thử.

## Iteration 5 · 07/11/2026

Expo SDK 57.

| Kiểm tra | Kết quả |
| --- | --- |
| npm ci | Cài lại từ lockfile thành công. |
| npm run typecheck / npm run lint | Exit 0 cho cả hai. |
| npm test | 8/8 nhóm qua, gồm khôi phục checkout, giá, khuyến mãi, dữ liệu theo tài khoản, chấm điểm tiếng Việt và REST API. |
| npx expo install --check | Phiên bản native tương thích SDK 57. |
| Android export | Xuất bundle Hermes thành công với EXPO_PUBLIC_API_URL là HTTPS. Config Preview đã từ chối URL HTTP trong kiểm thử. |
| HTTPS | Qua Quick Tunnel, GET /api/foods trả 30 món có URL ảnh riêng. Ảnh mẫu trả 200. Backend demo dùng file dữ liệu riêng. |
| Web | Playwright mở đủ 15 route, không có pageerror. |
| Checkout E2E | Đăng nhập → giỏ → áp FOODNOW10 → POST đã lưu nhưng chặn phản hồi → rời màn hình → mở lại giỏ → đối chiếu → nhận đúng mã đơn cũ. Tổng 50.100đ cho một phần cơm. Sau đó chuyển trạng thái giao mô phỏng. |
| Responsive | 390×844, 844×390 và 1024×768 không tràn ngang. Đã xem ảnh chụp bản mobile. |
| Gợi ý | “Bữa tối món chay dưới 45 nghìn” trả 5 món kèm lý do và điểm. |

Chưa có Expo/GitHub CLI đăng nhập, thiết bị native kết nối, APK ký hoặc link GitHub. Quick Tunnel chỉ là API demo tạm thời. Cần URL ổn định và thiết bị thật để xác minh tiêu chí phân phối. Xem BUILD_GUIDE.md.

npm ci báo 14 cảnh báo dependency gồm 11 moderate, 3 high. Cần kiểm tra mức ảnh hưởng và bản vá tương thích trước khi đưa backend ra sử dụng lâu dài.


ChatGPT đã đối chiếu execution record và chấp nhận source iteration 5. Việc triển khai, APK đã ký và thiết bị thật vẫn chờ xác minh.


## Iteration 6 · 07/11/2026

- TypeScript, lint, kiểm tra dependency SDK 57 và 9/9 bài kiểm thử đều qua.
- Test REST mở lại API từ cùng file dữ liệu và xác nhận tổng tiền, trạng thái đơn đã lưu. Chưa kiểm tra volume của host bên ngoài.
- Android export thành công với tên miền HTTPS mẫu để kiểm tra cấu hình. Chưa tạo APK có ký.
- Preview chặn HTTP, localhost, IP, hậu tố LAN và các miền Quick Tunnel đã liệt kê. Cần xác nhận tên miền thật truy cập được trước khi chạy EAS.

### Kiểm tra dependency

npm audit báo 14 mục trong cây dependency. Ba mục mức cao cùng liên quan đến chuỗi Expo Router → query-string → decode-uri-component. Đây là rủi ro ứng dụng bị chậm hoặc treo khi phân tích URL mã hóa bất thường. Backend Express chỉ dùng Express và CORS, nên chuỗi Expo Router không nằm trong đường xử lý request của API. Các mục còn lại liên quan đến công cụ lint, glob và fingerprint. Cấu hình SDK 57 và lockfile được giữ nguyên vì npm audit đề xuất đổi phiên bản major và bản decoder đã vá chuyển sang ESM trong khi query-string hiện dùng CommonJS. Xem [advisory về decoder](https://github.com/advisories/GHSA-qr28-fpjm-wq7f).

Expo và GitHub CLI chưa đăng nhập. Git local chưa có danh tính tác giả hoặc remote. Còn cần host có ổ dữ liệu bền vững, APK được ký, thiết bị thật và link GitHub.

- Web E2E iteration 6 đi qua 15 route ở ba kích thước 390×844, 844×390 và 1024×768. Đã kiểm tra nhãn mô phỏng, áp mã giảm giá, khôi phục đúng đơn FN-73FC6B0F sau mất phản hồi, đổi trạng thái và xem lịch sử. Tổng tiền 50.100đ.

## Chuẩn bị bản phát hành · 07/11/2026

- TypeScript, ESLint, 10/10 test Node và kiểm tra dependency Expo đều qua.
- Test API xác nhận CORS theo cấu hình, mã 429 cùng Retry-After khi vượt giới hạn và vẫn tải được catalog. Test REST xác nhận lấy lại đơn đã lưu.
- Playwright chạy đủ 15 route và ba kích thước 390×844, 844×390 và 1024×768 với Reduced Motion giả lập. Luồng checkout mất phản hồi rồi mở lại trả đúng mã đơn, tổng 50.100đ và hiển thị được lịch sử.
- Android Hermes export qua với URL HTTPS mẫu. Project Expo đã liên kết với `@n0rman/foodnow`.
- npm audit vẫn báo 14 mục, gồm ba mục mức cao trong cùng chuỗi decoder của Expo Router. Giữ SDK 57 vì bản sửa do audit đề xuất yêu cầu đổi phiên bản major.

## API và mã nguồn bản phát hành · 07/11/2026

- API Railway trả 30 món, ảnh JPEG mẫu trả HTTP 200 và yêu cầu xem đơn thiếu đăng nhập trả HTTP 401. [Catalog HTTPS](https://foodnow-api-production.up.railway.app/api/foods)
- Tạo đơn thử `FN-C6B8D613` với mã `FOODNOW10`. Yêu cầu lặp lại trả cùng mã đơn. Khởi động lại dịch vụ và lấy lại được đúng đơn, tổng 85.200đ và trạng thái “Đang chuẩn bị”. Dịch vụ chạy một replica và ghi vào volume `/data`.
- Đã kiểm tra source trên nhánh `main` của repo riêng tư. [FoodNow](https://github.com/Norman-IUH/FoodNow)
- EAS Preview tạo APK Android 1.0.0 (`vn.edu.iuh.foodnow`) từ commit `b81d19a`. Đã tải tệp, kiểm tra tính toàn vẹn ZIP, khối chữ ký APK và URL API Railway trong bundle Hermes. Còn kiểm thử cài đặt và luồng đặt món trên Android thật. [Bản build Expo](https://expo.dev/accounts/n0rman/projects/foodnow/builds/eb1481b4-f6ca-4645-9781-7ed3da50fb3e)

## Kiểm tra sau sự cố Windows · 10/11/2026

Lúc bắt đầu, Git sạch và nhánh `main` tại máy trùng GitHub. Web và API cục bộ chưa chạy. `npm ci` cài lại từ lockfile thành công. Chưa thấy bằng chứng mất source hoặc lỗi dữ liệu do sự cố.

| Kiểm tra | Kết quả |
| --- | --- |
| `npm ci`, `npm run typecheck`, `npm run lint` | PASS. |
| `npm test` | PASS 10/10, gồm tổng tiền, gợi ý, khôi phục checkout, sở hữu đơn, 401/409/429 và lưu đơn qua restart API cục bộ. |
| `npx expo install --check`, `npx expo-doctor` | PASS sau khi khai báo trực tiếp `expo-font` phiên bản tương thích SDK 57. Expo Doctor từ 20/21 lên 21/21. |
| Android export | PASS với URL HTTPS Railway, dùng Hermes. |
| `START_FOODNOW.ps1` | PASS trên Windows PowerShell. Mở Express và Expo Web, in URL/log. Chạy lần hai báo cổng bận và giữ nguyên PID hai tiến trình. |
| Playwright | PASS 15 route và ba kích thước 390×844, 844×390, 1024×768. Checkout mất phản hồi sau khi API lưu, lần thử lại trả đúng đơn `FN-3E2BEDF9`, tổng 50.100đ. Đã kiểm tra trạng thái giao hàng demo và 5 gợi ý. |
| Playwright tài khoản và lỗi | PASS đăng ký, đăng xuất, khôi phục phiên và địa chỉ sau reload, thử lại khi catalog trả 429 và 500. |
| Playwright tìm kiếm và giỏ | PASS tìm không dấu, lọc theo giá, lưu yêu thích, khôi phục ghi chú và số lượng sau reload, đổi số lượng và xóa món. |
| Railway | Deployment SUCCESS. HTTPS trả 6 quán và 30 món, JPEG mẫu trả 200, đơn hàng thiếu xác thực trả 401. Dùng bản ghi kiểm thử restart ngày 07/11 ở trên cho tiêu chí lưu trữ qua restart Railway. |
| GitHub và Expo | Repo riêng tư. EAS build 1.0.0 vẫn FINISHED và APK tải được. SHA-256 của bản trên máy trùng lần tải ban đầu. Log Gradle xác nhận APK cũ đã đóng gói `expo-font` 57.0.4. Giữ bản APK này. |
| Android thật | CHƯA XÁC MINH. Cần cài APK và thử đăng nhập, xem món, đặt đơn và xoay màn hình trên điện thoại. |

`npm audit --json` còn 12 mục (9 moderate, 3 high), trong đó 3 mục high thuộc cùng chuỗi decoder của Expo Router. `npm audit --omit=dev` còn 7 mục trong cây dependency dùng cho cả Expo và API. Bản sửa major được audit đề xuất nằm ngoài SDK 57. Đã kiểm tra Git không theo dõi file môi trường cục bộ, keystore hoặc dữ liệu đơn. Test có ghi đơn dùng API cục bộ và file dữ liệu thử riêng.
