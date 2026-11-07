# 15 câu hỏi vấn đáp

1. **FoodNow giải quyết bài toán gì?** Duyệt món, chọn giỏ, đặt đơn và theo dõi trạng thái trên ứng dụng demo.
2. **Vì sao dùng Expo Router?** Tên file ánh xạ vào route, dễ tách bốn tab và các màn hình chi tiết.
3. **Có bao nhiêu màn hình?** Có 15 route nghiệp vụ, chi tiết ở SCREEN_LIST.md.
4. **Redux lưu gì?** Giỏ, yêu thích, địa chỉ, phiên và snapshot checkout. Cập nhật giỏ bằng reducer có kiểm tra số lượng.
5. **TanStack Query khác Redux ở đâu?** Quản lý cache và làm mới dữ liệu server như thực đơn và lịch sử đơn.
6. **Axios dùng ở đâu?** GET để đọc thực đơn và đơn, POST để đăng nhập/đặt hàng, PATCH để đổi trạng thái demo.
7. **Sao không tin giá client?** Server tìm lại món theo ID và tính tổng từ giá hiện có trước khi lưu đơn.
8. **Mã giảm giá hoạt động thế nào?** Server kiểm mã, tính phần trăm trên tiền món, cộng phí giao cố định bằng VND nguyên.
9. **Nếu server lưu đơn nhưng mất phản hồi?** Client giữ requestId và snapshot đã lưu. Gửi lại nhận đúng đơn cũ nếu nội dung trùng.
10. **Đổi tài khoản có thấy đơn người khác không?** API lọc theo chủ sở hữu; client tách yêu cầu checkout chờ theo tài khoản và API.
11. **Phiên được giữ ở đâu?** SecureStore trên native, sessionStorage trên web, token được hash và hết hạn ở server.
12. **Gợi ý món dùng mô hình gì?** Quy tắc có trọng số dựa trên ngân sách, bữa, khẩu vị và tag; không huấn luyện mô hình.
13. **Giao diện thích ứng ra sao?** Dùng chiều rộng cửa sổ để đổi số cột, giới hạn chiều rộng nội dung và hỗ trợ xoay.
14. **APK khác Android export thế nào?** Export tạo bundle JavaScript, còn APK cần đóng gói native và ký để cài thiết bị.
15. **Hạn chế của backend demo là gì?** Một tiến trình ghi file JSON và dùng chung hạn mức request. Khi cần phục vụ nhiều người, chuyển sang kho dữ liệu có giao dịch và giới hạn lưu lượng ở lớp mạng.
