# API

Tiền tính bằng VND nguyên. Lỗi có dạng `{ "message": "Thông báo tiếng Việt" }`.

| HTTP | Endpoint sau /api | Dữ liệu |
| --- | --- | --- |
| GET | /restaurants, /restaurants/:id | Danh sách hoặc chi tiết quán |
| GET | /foods, /foods/:id | Thực đơn, hỗ trợ query category |
| GET | /images/:file | Ảnh JPEG theo URL từ food.image |
| GET | /promotions | Mã và phần trăm giảm |
| POST | /auth/register, /auth/login | Email, password và name khi đăng ký. Trả token và user. |
| POST | /auth/logout | Thu hồi token |
| PATCH | /profile | Đổi name |
| GET | /orders, /orders/:id | Đơn thuộc tài khoản |
| POST | /orders | items gồm id, quantity, note. Kèm requestId duy nhất cho mỗi lần đặt, address, code, note và payment COD hoặc DEMO. |
| PATCH | /orders/:id | Chuyển sang trạng thái giao hàng mô phỏng tiếp theo |

Các endpoint đơn, hồ sơ và đăng xuất yêu cầu `Authorization: Bearer <token>`. Mã HTTP chính gồm 201 khi tạo đơn, 400 khi dữ liệu sai, 401 khi thiếu phiên, 404 khi không tìm thấy và 409 khi email trùng.
