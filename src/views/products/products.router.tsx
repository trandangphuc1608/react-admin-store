import { AppstoreOutlined } from "@ant-design/icons";
import React from "react";
import { AdminRouterItem } from "../../router";

// Tải file giao diện Sản phẩm mà bạn vừa tạo (Chỉ tải khi nào người dùng bấm vào - giúp web chạy nhanh hơn)
const ProductIndex = React.lazy(() => import("./index"));

export const productsRouter: AdminRouterItem = {
  path: "/products", // Đường dẫn trên trình duyệt sẽ là localhost:5173/products
  element: <ProductIndex />,
  meta: {
    key: "/products",     // Phải trùng với path để menu sáng lên khi bấm
    label: "Sản phẩm",    // Tên hiển thị trên thanh Menu bên trái
    icon: <AppstoreOutlined />, // Icon cái hộp siêu hợp với kho hàng
    order: 2,             // Vị trí thứ tự trên Menu (Để nó đứng dưới cái Dashboard)
    requiresAuth: true,   // Bắt buộc phải đăng nhập mới được xem
  },
};

// Bắt buộc phải export default để thằng Auto Load Router quét được
export default productsRouter;