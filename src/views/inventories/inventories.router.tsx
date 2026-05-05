import React, { Suspense } from "react";
import { DatabaseOutlined } from "@ant-design/icons";
import { AdminRouterItem } from "../../router";
import { Spin } from "antd";

const InventoryIndex = React.lazy(() => import("./index"));

export const inventoriesRouter: AdminRouterItem = {
  path: "/inventories",
  element: (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>}>
      <InventoryIndex />
    </Suspense>
  ),
  meta: {
    key: "/inventories",
    label: "Tồn kho",
    icon: <DatabaseOutlined />,
    order: 4, // Xếp thứ 4 (Ngay dưới phần Sản phẩm)
    requiresAuth: true,
  },
};

export default inventoriesRouter;