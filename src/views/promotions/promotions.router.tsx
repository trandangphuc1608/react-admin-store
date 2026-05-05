import React, { Suspense } from "react";
import { GiftOutlined } from "@ant-design/icons";
import { AdminRouterItem } from "../../router";
import { Spin } from "antd";

const PromotionIndex = React.lazy(() => import("./index"));

export const promotionsRouter: AdminRouterItem = {
  path: "/promotions",
  element: (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>}>
      <PromotionIndex />
    </Suspense>
  ),
  meta: {
    key: "/promotions",
    label: "Khuyến mãi",
    icon: <GiftOutlined />,
    order: 8, // Xếp dưới phần Nhân sự
    requiresAuth: true,
  },
};

export default promotionsRouter;