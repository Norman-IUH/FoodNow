# FoodNow

Ứng dụng đặt món demo cho môn Lập trình thiết bị di động tại IUH. Expo SDK 57, Expo Router, Tamagui, Redux Toolkit, AsyncStorage, TanStack Query, Axios và Express.

## Kiến trúc và thư mục

Expo Router mở các màn hình trong `src/app/`. `src/features/` chứa luồng duyệt món, tài khoản và đặt hàng. `src/components/` và `src/theme/` cung cấp giao diện Tamagui. Redux lưu giỏ hàng và trạng thái checkout. TanStack Query và Axios lấy dữ liệu từ Express qua HTTPS. Backend kiểm tra quyền sở hữu đơn và tính lại giá trước khi lưu.

| Thư mục | Nội dung |
| --- | --- |
| `src/services/`, `src/store/` | Kết nối API, quản lý phiên và khôi phục đơn đang chờ |
| `backend/` | REST API, thực đơn và các bài kiểm thử |
| `shared/` | Quy tắc xác thực, tính giá và gợi ý món theo luật |
| `assets/`, `docs/` | Ảnh ứng dụng, hướng dẫn demo và đối chiếu yêu cầu |

## Chạy

Yêu cầu Node.js 22.13 trở lên. Trên Windows, mở PowerShell trong thư mục FoodNow:

```powershell
npm ci
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\START_FOODNOW.ps1
```

Chỉ cần chạy lại lệnh thứ hai sau khi khởi động lại Windows. Script in địa chỉ web, API, vị trí log và lệnh dừng đúng hai tiến trình vừa mở. Mở [FoodNow trên máy này](http://127.0.0.1:8081) sau khi script báo sẵn sàng. Nếu cổng đã có tiến trình sử dụng, kiểm tra tiến trình đó trước khi thử lại.

Cách chạy thủ công dùng hai terminal trong thư mục FoodNow:

```sh
npm ci
npm run api
```

```sh
npm run web
```

Tài khoản demo: `demo@foodnow.vn` / `FoodNow123`. Mã giảm giá `FOODNOW10` hoặc `ANNGON15`. Có sẵn 6 quán, 30 món và một đơn mẫu. Bạn cũng có thể đăng ký tài khoản demo khác.

Script Windows bật chế độ demo cục bộ với mật khẩu 1–128 ký tự. API mặc định yêu cầu 8–128 ký tự. Để bật demo khi chạy thủ công, đặt `HOST=127.0.0.1` và `FOODNOW_DEMO=1` cho tiến trình API ngoài production.

Ứng dụng hỗ trợ duyệt và tìm món, lọc giá, yêu thích, giỏ hàng lưu trên thiết bị, địa chỉ, áp mã, đặt đơn, xem lịch sử, chuyển trạng thái giao hàng demo và gợi ý món theo nhu cầu.

Để chạy trên điện thoại, sao chép `.env.example` thành `.env.development.local`, sửa `EXPO_PUBLIC_API_URL` theo địa chỉ LAN của máy chạy API, rồi chạy `npm start`. Xem [hướng dẫn chạy thiết bị và build APK](docs/BUILD_GUIDE.md).

## Kiểm tra và báo cáo

Bản nộp Android 1.0.0 dùng API HTTPS trên Railway. Expo ghi nhận bản tải hết hạn ngày 14/12/2026. [Tải APK](https://expo.dev/artifacts/eas/ZN14wq1OF6GCab8GHZp0rY-uDgVYqaxWEOqQAlVV1Qw.apk) · [Bản build Expo](https://expo.dev/accounts/n0rman/projects/foodnow/builds/6ee7ecdd-8062-46c0-9896-745fd946e24a)

Khi build APK Preview, dùng `EXPO_PUBLIC_API_URL=https://foodnow-api-production.up.railway.app/api` trong môi trường EAS Preview, rồi chạy `npx eas-cli@latest build --platform android --profile preview`. Bản cài đặt gọi API HTTPS trên Railway. Tài khoản, phiên và đơn hàng được lưu trong `/data/data.json` trên volume Railway của một replica.

```sh
npm run typecheck
npm run lint
npm test
npx expo install --check
npx expo-doctor
```

[Yêu cầu](docs/REQUIREMENTS.md) · [Kiến trúc](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Màn hình](docs/SCREEN_LIST.md) · [Kịch bản demo](docs/DEMO_SCRIPT.md) · [Gợi ý món](docs/AI_EXPLANATION.md) · [Kiểm thử](docs/TEST_REPORT.md) · [15 câu vấn đáp](docs/VIVA.md) · [Ảnh thực đơn](docs/MENU_IMAGES.md)
