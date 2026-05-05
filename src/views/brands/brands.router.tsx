import React, { Suspense } from "react";
import { TagsOutlined } from "@ant-design/icons";
import { AdminRouterItem } from "../../router";
import { Spin } from "antd";

// Thêm Suspense để bọc trang, tránh lỗi màn hình trắng khi mạng chậm
const BrandIndex = React.lazy(() => import("./index"));

export const brandsRouter: AdminRouterItem = {
  path: "/brands",
  element: (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>}>
      <BrandIndex />
    </Suspense>
  ),
  meta: {
    key: "/brands",
    label: "Thương hiệu",
    icon: <TagsOutlined />,
    order: 4,
    requiresAuth: true,
  },
};

export default brandsRouter;