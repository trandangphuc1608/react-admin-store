import React, { Suspense } from "react";
import { StarOutlined } from "@ant-design/icons";
import { AdminRouterItem } from "../../router";
import { Spin } from "antd";

const ReviewIndex = React.lazy(() => import("./index"));

export const reviewsRouter: AdminRouterItem = {
  path: "/reviews",
  element: (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>}>
      <ReviewIndex />
    </Suspense>
  ),
  meta: {
    key: "/reviews",
    label: "Đánh giá",
    icon: <StarOutlined />,
    order: 5, // Xếp dưới phần Sản phẩm/Tồn kho
    requiresAuth: true,
  },
};

export default reviewsRouter;