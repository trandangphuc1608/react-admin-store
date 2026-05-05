import React, { Suspense } from "react";
import { TeamOutlined } from "@ant-design/icons";
import { AdminRouterItem } from "../../router";
import { Spin } from "antd";

// 1. Dùng Lazy load để tối ưu tốc độ, bấm vào mới tải
const CustomersPage = React.lazy(() => import("."));

export const customersRouter: AdminRouterItem = {
  path: "/customers",
  element: (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>}>
      <CustomersPage />
    </Suspense>
  ),
  meta: {
    key: "/customers",
    label: "Customers", // Bạn có thể đổi thành 'Khách hàng' cho thuần Việt
    title: "Customers",
    icon: <TeamOutlined />,
    order: 2, // Đổi số này để di chuyển vị trí Menu lên xuống
    requiresAuth: true, // 2. Thêm khóa bảo vệ bắt buộc đăng nhập
  },
};

export default customersRouter;