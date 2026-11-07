# Giải thích bộ gợi ý

FoodNow dùng quy tắc và điểm có trọng số. Bộ gợi ý chạy trong ứng dụng trên thực đơn lấy từ API.

1. Chuẩn hóa chữ thường, dấu tiếng Việt và chữ đ. Nhận 40k, 40 nghìn, 50.000 đồng hoặc “dưới 40000”.
2. Lọc món vượt ngân sách. Với “không cay” hoặc “ít cay”, loại món có tag cay.
3. Cộng điểm nếu khớp khẩu vị và đặc điểm như cay, chay, ít dầu mỡ hoặc no bụng; cộng điểm bữa sáng, trưa, tối hoặc ăn nhẹ. Khớp nhóm món thêm 3 điểm và khớp một từ trong tên thêm 2 điểm.
4. Xếp điểm giảm dần rồi giá tăng dần. Hiển thị tối đa 5 món, tiêu chí khớp và điểm. Điểm là trọng số quy tắc, không biểu thị xác suất.

Ví dụ “Bữa tối món chay dưới 45k” ưu tiên món chay có tag ăn tối, nằm trong ngân sách. “Bữa sáng không cay dưới 40k” loại món cay, ưu tiên món có tag ăn sáng. Nếu dữ liệu không có món hợp lệ, màn hình báo không có kết quả. Có thể mở chi tiết để lưu hoặc thêm món.

Cách này dễ giải thích, không cần API key, và phụ thuộc độ chính xác của tag thực đơn. Không dùng mô hình huấn luyện hay LLM.
