# Ảnh thực đơn

30 ảnh JPEG minh họa trong assets/menu, tạo bằng công cụ imagegen tích hợp rồi tách từ một atlas 5 cột × 6 hàng. Thứ tự hàng là cơm, món nước, bánh và xôi, món chay, pizza, đồ uống. Mỗi ô khớp ID món trong backend/catalog.mjs.

Prompt dùng ảnh đồ ăn Việt theo từng tên món, góc nhìn hơi chếch từ trên, ánh sáng tự nhiên, nền kem và bát đĩa đất nung. Atlas không có chữ hay watermark và mỗi món nằm trong một ô riêng. Đây là ảnh minh họa, không phải ảnh món bán tại quán.

## Prompt tạo atlas

```text
Generate one FoodNow menu photo atlas for a mobile app. Strict exact uniform grid of 5 columns by 6 rows, thirty separate rectangular photographs that fill the canvas edge to edge. Every boundary at exactly 1/5 of the canvas width and 1/6 of height. No gutters, borders, writing, text, watermarks, or collage overlaps. Each cell shows exactly one dish centered, food occupies central 70% of that cell. Bright natural restaurant editorial photography, overhead 3/4 angle, warm cream backgrounds and understated earthenware. In exact row-major order left to right:
Row 1: Vietnamese broken rice with grilled pork chop; rice with crispy fried chicken; shaking beef with rice; braised fish with rice; grilled chicken with rice.
Row 2: rare beef pho; chicken pho; spicy Hue beef noodle soup; Vietnamese crab tomato noodle soup; clear hủ tiếu pork noodle soup.
Row 3: Vietnamese fried egg baguette; pork banh mi; chicken banh mi; savory Vietnamese sticky rice with sausage; white steamed pork bun.
Row 4: mixed vegetable salad; vegetarian vermicelli bowl; tofu rice bowl; Vietnamese fresh vegetable spring rolls; avocado salad.
Row 5: cheese pizza; spicy pepperoni pizza with red chili; mushroom pizza; chicken pizza; mixed vegetable pizza.
Row 6: peach iced tea; lychee iced tea; lime iced tea; Vietnamese iced milk coffee; freshly squeezed orange juice.
All 30 cells visually separate and positioned on exact equal grid; render as one near-square atlas with photo cells slightly landscape.
```
