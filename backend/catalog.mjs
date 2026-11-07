const menus = [
  ['Bếp Sài Gòn', 'Cơm', ['Cơm tấm sườn', 'Cơm gà xối mỡ', 'Cơm bò lúc lắc', 'Cơm cá kho', 'Cơm gà nướng']],
  ['Phở Góc Phố', 'Món nước', ['Phở bò tái', 'Phở gà', 'Bún bò cay', 'Bún riêu', 'Hủ tiếu']],
  ['Tiệm Bánh Sáng', 'Ăn sáng', ['Bánh mì trứng', 'Bánh mì thịt', 'Bánh mì gà', 'Xôi mặn', 'Bánh bao']],
  ['Vườn Xanh', 'Món chay', ['Salad rau củ', 'Bún chay', 'Cơm đậu hũ', 'Gỏi cuốn chay', 'Salad bơ']],
  ['Lò Pizza', 'Ăn vặt', ['Pizza phô mai', 'Pizza cay', 'Pizza nấm', 'Pizza gà', 'Pizza rau củ']],
  ['Trạm Trà', 'Đồ uống', ['Trà đào', 'Trà vải', 'Trà chanh', 'Cà phê sữa', 'Nước cam']],
];
const tagGroups = [['no bụng', 'ăn trưa', 'ăn tối'], ['no bụng', 'ăn sáng', 'ăn trưa'], ['ăn sáng', 'ăn nhẹ'], ['ít dầu mỡ', 'món chay', 'ăn trưa', 'ăn tối'], ['ăn nhẹ', 'ăn tối'], ['giải khát', 'ăn nhẹ']];
export const restaurants = menus.map(([name, category], i) => ({
  id: String(i + 1), name, category, image: '/images/' + (i + 1) + '-1.jpg', open: i !== 5, description: 'Quán demo tại TP. Hồ Chí Minh · phục vụ 08:00–21:00',
}));
export const foods = menus.flatMap(([, category, names], i) => names.map((name, j) => ({
  id: `${i + 1}-${j + 1}`, restaurantId: String(i + 1), category, name,
  price: [39000, 35000, 22000, 32000, 49000, 24000][i] + j * 4000,
  description: `${name}, lựa chọn từ thực đơn ${menus[i][0]}.`,
  image: '/images/' + (i + 1) + '-' + (j + 1) + '.jpg',
  tags: [...tagGroups[i], ...(name.includes('cay') ? ['cay'] : [])],
})));
