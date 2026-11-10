# Chạy FoodNow và phân phối APK

## Development qua Wi-Fi

Chạy `npm ci`, rồi mở terminal chạy `npm run api`. Tìm IPv4 Wi-Fi bằng `ipconfig`. Sao chép `.env.example` thành `.env.development.local` và điền `EXPO_PUBLIC_API_URL=http://<IP>:3001/api`. File này được gitignore.

- **Safari trên iPhone:** cùng Wi-Fi, chạy `npm run web -- --lan --port 8083`, mở `http://<IP>:8083`. Nếu thiếu món, mở `http://<IP>:3001/api/foods` trực tiếp để kiểm tra API.
- **Expo Go:** giữ SDK 57, kiểm tra [bản Expo Go tương thích](https://expo.dev/go). Đăng nhập cùng tài khoản Expo trong CLI và Expo Go, chạy `npx expo start --go --lan` và quét QR. Xem [yêu cầu Expo Go trên iOS](https://expo.dev/changelog/expo-go-57-login).
- Tài khoản demo `demo@foodnow.vn` / `FoodNow123`. Kiểm tra catalog, giỏ sau reload, đặt đơn, lịch sử, gợi ý và xoay màn hình.

Safari chạy miễn phí trên cùng Wi-Fi. Expo Go cũng miễn phí khi có phiên bản tương thích với SDK 57 trên iPhone của bạn. Safari kiểm tra bản web. Cần mở Expo Go hoặc APK trên thiết bị để xác nhận bản native.

## API HTTPS

Build phân phối cần địa chỉ HTTPS ổn định có hậu tố `/api`, truy cập được từ mạng di động. Backend chạy `npm ci && npm run api` trên host Node.js với thư mục dữ liệu bền vững. Đặt `PORT`, `HOST` và `FOODNOW_DATA_FILE` theo host.

Trên host, cấp một thư mục hoặc volume bền vững cho một tiến trình API. Ví dụ mount ổ lưu trữ vào `/var/lib/foodnow`, cấp quyền ghi cho tài khoản chạy Node và cấu hình:

```env
HOST=0.0.0.0
PORT=3001
FOODNOW_DATA_FILE=/var/lib/foodnow/data.json
```

Khởi tạo file dữ liệu demo mới trên host. Chỉ nhập địa chỉ và thông tin giả khi dùng tài khoản demo dùng chung. Nếu có web public, đặt `FOODNOW_WEB_ORIGINS` thành danh sách origin web được phép, phân tách bằng dấu phẩy. App native dùng Bearer token như bình thường. API giới hạn 30 lượt đăng nhập hoặc đăng ký và 180 lượt truy cập nhóm đơn hàng hoặc hồ sơ mỗi phút cho cả tiến trình demo.

Dùng cổng do host cấp nếu host tự quản lý PORT. Khởi chạy bằng `npm ci` và `npm run api`, trỏ tên miền HTTPS của host đến cổng API. Khi cập nhật app, giữ nguyên volume và đường dẫn file. Backend kiểm tra thư mục dữ liệu có thể ghi trước khi lắng nghe. Chạy một replica vì cơ sở dữ liệu JSON sử dụng một tiến trình ghi.

Tạo đơn demo qua HTTPS, ghi lại mã, restart dịch vụ rồi đăng nhập và mở lại cùng mã đơn. Kiểm tra từ mạng di động trước khi gắn tên miền vào EAS Preview.

Nếu dùng Railway, chọn repo FoodNow, đặt Start Command thành `npm run api`, mount volume tại `/data` và đặt `FOODNOW_DATA_FILE=/data/data.json`. Giữ một replica và tạo domain HTTPS trong Public Networking. Gói Free có hỗ trợ volume trong giới hạn tài khoản. Kiểm tra tín dụng và giới hạn trong dashboard trước khi bật dịch vụ. [Giới hạn Railway](https://docs.railway.com/pricing/plans) · [Volume Railway](https://docs.railway.com/volumes/reference)

Bản demo dùng dịch vụ `foodnow-api`, một replica, và volume tại `/data`. URL gốc cho app là `https://foodnow-api-production.up.railway.app/api`. [Kiểm tra danh sách món](https://foodnow-api-production.up.railway.app/api/foods)

Có thể thử Cloudflare Quick Tunnel với dữ liệu riêng trên Windows. Chạy trong hai terminal ở FoodNow:

```powershell
$env:HOST = '127.0.0.1'
$env:PORT = '3002'
$env:FOODNOW_DATA_FILE = Join-Path $env:TEMP 'foodnow-demo.json'
npm run api
```

```powershell
cloudflared tunnel --url http://127.0.0.1:3002 --protocol http2
```

Lấy URL được in ra và kiểm tra `<URL>/api/foods`. URL tạm dừng hoạt động khi tiến trình ngừng và có thể đổi ở lần mở sau. Dùng URL cố định cho APK nộp. Xem [Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/).

## Android APK qua EAS

1. Đăng nhập Expo CLI vào tài khoản có quyền trên project FoodNow. Kiểm tra liên kết bằng `npx eas-cli@latest project:info`.
2. Đặt URL API bằng `npx eas-cli@latest env:set preview --name EXPO_PUBLIC_API_URL --value https://TEN-MIEN/api --visibility plaintext`. Thay `TEN-MIEN` bằng tên miền HTTPS đã xác minh. Profile Preview bỏ qua dotenv cục bộ và yêu cầu tên miền HTTPS cố định. URL LAN, localhost và các miền Quick Tunnel được liệt kê trong app.config.js sẽ bị từ chối.
3. Chạy `npx eas-cli@latest build --platform android --profile preview`. Chọn tạo hoặc dùng Android keystore trong EAS.
4. Sau khi EAS báo thành công, lấy link APK, cài trên Android và thử qua 4G/5G. Đăng nhập, tải món và đặt đơn trước khi chia sẻ link artifact.

Tham khảo [EAS APK](https://docs.expo.dev/build-reference/apk/) và [biến EAS](https://docs.expo.dev/eas/environment-variables/).

## GitHub

Đăng nhập bằng `gh auth login --hostname github.com --web`. Nếu Git chưa có danh tính, đặt `git config user.name "Tên tác giả"` và `git config user.email "Email dùng cho commit"` trong FoodNow. Tạo repository riêng tư của nhóm hoặc dùng repo đích đã có quyền ghi. Sau đó chạy trong FoodNow:

```sh
git status
git add .
git commit -m "Complete FoodNow demo"
git branch -M main
git remote add origin <URL-repo>
git push -u origin main
```

Kiểm tra `.env*.local` và `backend/data.json` không được stage. Nếu chưa có repo local thì chạy `git init -b main` trước khi add. Sau push, mở GitHub để kiểm tra README và source.
