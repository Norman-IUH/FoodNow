# Kiến trúc FoodNow

Expo Router ánh xạ 15 route vào các nhóm Catalog, Account và Orders. Các component Tamagui dùng chung nằm trong src/components; bảng màu ở src/theme. Mỗi món có ảnh minh họa riêng trong assets/menu.

```mermaid
flowchart LR
    Screen["15 màn hình Expo Router"] --> Query["TanStack Query"]
    Query --> Axios
    Screen --> Redux["Redux Toolkit"]
    Redux --> Local["AsyncStorage: giỏ, địa chỉ, đơn chờ"]
    Redux --> Session["SecureStore / sessionStorage"]
    Axios --> API["Express REST"]
    API --> Catalog["Thực đơn và ảnh"]
    API --> DB["JSON đơn, tài khoản và phiên"]
```

TanStack Query giữ cache dữ liệu server. Redux giữ dữ liệu người dùng thao tác ngay, gồm giỏ, món yêu thích, địa chỉ, phiên và yêu cầu đặt hàng đang chờ. Native dùng SecureStore cho phiên; web dùng sessionStorage. Token phía server có hạn bảy ngày và được lưu dạng hash.

Checkout ghi snapshot và requestId xuống AsyncStorage trước khi gửi. Khóa snapshot gồm địa chỉ API và ID tài khoản. Sau reload hoặc đăng nhập lại đúng tài khoản, màn hình giỏ có đường dẫn đối chiếu đơn cũ. Express trả lại đơn đã có khi cùng mã và cùng nội dung, hoặc 409 khi nội dung khác. Redux ghi việc trừ món và bỏ snapshot trong cùng lần cập nhật. Điều này cho phép mở lại và đối chiếu nếu máy chủ đã lưu nhưng phản hồi bị mất.

API kiểm tra quyền và tính lại giá từ thực đơn. Backend demo chạy một tiến trình, ghi file tạm rồi đổi tên để lưu dữ liệu.
