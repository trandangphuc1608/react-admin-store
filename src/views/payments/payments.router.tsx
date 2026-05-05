import React, { Suspense } from "react";
import { DollarOutlined } from "@ant-design/icons";
import { AdminRouterItem } from "../../router";
import { Spin } from "antd";

const PaymentIndex = React.lazy(() => import("./index"));

export const paymentsRouter: AdminRouterItem = {
  path: "/payments",
  element: (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>}>
      <PaymentIndex />
    </Suspense>
  ),
  meta: {
    key: "/payments",
    label: "Thanh toán",
    icon: <DollarOutlined />,
    order: 6, // Xếp dưới phần Đơn hàng
    requiresAuth: true,
  },
};

export default paymentsRouter;