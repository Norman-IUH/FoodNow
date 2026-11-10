# FoodNow

Ứng dụng đặt món demo cho môn Lập trình thiết bị di động tại IUH. Expo SDK 57, Expo Router, Tamagui, Redux Toolkit, AsyncStorage, TanStack Query, Axios và Express.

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

Ứng dụng hỗ trợ duyệt và tìm món, lọc giá, yêu thích, giỏ hàng lưu trên thiết bị, địa chỉ, áp mã, đặt đơn, xem lịch sử, chuyển trạng thái giao hàng demo và gợi ý món theo nhu cầu.

Để chạy trên điện thoại, sao chép `.env.example` thành `.env.development.local`, sửa `EXPO_PUBLIC_API_URL` theo địa chỉ LAN của máy chạy API, rồi chạy `npm start`. Xem [hướng dẫn chạy thiết bị và build APK](docs/BUILD_GUIDE.md).

## Kiểm tra và báo cáo

Bản Android 1.0.0 dùng API HTTPS trên Railway. [Tải APK](https://expo.dev/artifacts/eas/rfJqbSdV9-2khRac-bABkgGo3ClUnZuDPY0AuBKM6Vg.apk) · [Bản build Expo](https://expo.dev/accounts/n0rman/projects/foodnow/builds/eb1481b4-f6ca-4645-9781-7ed3da50fb3e)

```sh
npm run typecheck
npm run lint
npm test
npx expo install --check
```

[Yêu cầu](docs/REQUIREMENTS.md) · [Kiến trúc](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Màn hình](docs/SCREEN_LIST.md) · [Kịch bản demo](docs/DEMO_SCRIPT.md) · [Gợi ý món](docs/AI_EXPLANATION.md) · [Kiểm thử](docs/TEST_REPORT.md) · [15 câu vấn đáp](docs/VIVA.md) · [Ảnh thực đơn](docs/MENU_IMAGES.md)
