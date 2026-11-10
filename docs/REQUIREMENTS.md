# Đối chiếu 12 tiêu chí kỹ thuật

| # | Tiêu chí | Trạng thái | Source và bằng chứng |
| --- | --- | --- | --- |
| 1 | 10–15 màn hình, khoảng 10 chức năng | Đạt trên web | 15 route trong `src/app` và nghiệp vụ trong `src/features`. Playwright mở đủ route. [Danh sách](SCREEN_LIST.md) |
| 2 | Backend hoặc Mock API | Đạt qua HTTPS | `backend/server.mjs` có REST, lưu JSON và kiểm quyền sở hữu đơn. Đơn thử vẫn giữ nguyên mã, tổng tiền và trạng thái sau khi khởi động lại Railway. [Kiểm thử](TEST_REPORT.md) |
| 3 | Axios gọi GET | Đạt | `src/services/api.ts` và `src/features/orders.tsx` gọi GET, POST, PATCH. [API](API.md) |
| 4 | Expo Project | Đạt | `app.json`, `app.config.js` và `package.json` dùng Expo SDK 57. Typecheck, Expo Doctor 21/21 và Android export đã qua. [Kiểm thử](TEST_REPORT.md) |
| 5 | AI basic | Đạt phần gợi ý theo luật | `shared/recommend.mjs` xếp hạng theo ngân sách, khẩu vị và bữa ăn. Có test tiếng Việt. Cần xác nhận nếu giảng viên yêu cầu mô hình học máy. [Thuật toán](AI_EXPLANATION.md) |
| 6 | Redux Toolkit hoặc TanStack Query | Đạt | `src/store` quản lý giỏ và checkout. `src/app/_layout.tsx` tạo QueryClient. Test Redux và E2E xác nhận khôi phục giỏ/đơn. |
| 7 | Tamagui | Đạt | `src/components/ui.tsx`, `src/theme/config.ts` và root layout cung cấp component và theme. |
| 8 | Animation basic | Đạt phần source và web | `src/features/catalog.tsx` tạo phản hồi thêm giỏ. `src/app/_layout.tsx` điều chỉnh chuyển màn hình theo Reduced Motion. |
| 9 | Responsive xoay ngang/tablet/iPad | Đạt web, chưa kiểm chứng native | `src/components/ui.tsx` đổi số cột theo chiều rộng. Playwright kiểm tra ba kích thước. |
| 10 | Build và phân phối qua internet | Đạt | EAS Preview tạo APK Android đã ký. Đã tải và kiểm tra gói chứa URL API Railway. [Bản build](https://expo.dev/accounts/n0rman/projects/foodnow/builds/eb1481b4-f6ca-4645-9781-7ed3da50fb3e) |
| 11 | Chạy trên thiết bị thật | Chưa kiểm chứng | Chờ cài APK hoặc chạy Expo Go trên thiết bị thật. [Quy trình](BUILD_GUIDE.md) |
| 12 | Source GitHub | Đã push, chờ cấp quyền chấm | Nhánh `main` đã được push lên repo riêng tư. Cần mời tài khoản GitHub của giảng viên nếu nộp link này. [FoodNow](https://github.com/Norman-IUH/FoodNow) |

Quy mô nhóm tối đa hai sinh viên và thời gian ba tuần cần được nhóm xác nhận riêng.
