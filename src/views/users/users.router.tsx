import React, { Suspense } from "react";
import { UserOutlined } from "@ant-design/icons";
import { AdminRouterItem } from "../../router"; // Đảm bảo đường dẫn này khớp với cấu trúc thư mục của bạn
import { Spin } from "antd";

// Tải lười (lazy load) trang danh sách người dùng để tối ưu tốc độ
const UserIndex = React.lazy(() => import("./index"));

export const usersRouter: AdminRouterItem = {
  path: "/users",
  element: (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>}>
      <UserIndex />
    </Suspense>
  ),
  meta: {
    key: "/users",
    label: "Người dùng",
    icon: <UserOutlined />,
    order: 5, // Thứ tự sắp xếp trên Menu (bạn có thể đổi số này để menu lên trên/xuống dưới)
    requiresAuth: true, // Yêu cầu đăng nhập mới được vào
  },
};

export default usersRouter;