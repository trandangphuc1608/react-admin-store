import React, { Suspense } from "react";
import { ShoppingCartOutlined } from "@ant-design/icons";
import { AdminRouterItem } from "../../router";
import { Spin } from "antd";

const OrderIndex = React.lazy(() => import("./index"));

export const ordersRouter: AdminRouterItem = {
  path: "/orders",
  element: (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>}>
      <OrderIndex />
    </Suspense>
  ),
  meta: {
    key: "/orders",
    label: "Đơn hàng",
    icon: <ShoppingCartOutlined />,
    order: 3,
    requiresAuth: true,
  },
};

export default ordersRouter;