import React, { Suspense } from "react";
import { IdcardOutlined } from "@ant-design/icons";
import { AdminRouterItem } from "../../router";
import { Spin } from "antd";

// Load Layout và các trang con
const TeamLayout = React.lazy(() => import("./teamLayout"));
const TeamIndex = React.lazy(() => import(".")); // Trỏ tới index.tsx vừa tạo ở Bước 1
const RolesIndex = React.lazy(() => import("./roles/index")); // Trang Roles

export const teamRouter: AdminRouterItem = {
  path: "/team",
  element: (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>}>
      <TeamLayout />
    </Suspense>
  ),
  meta: {
    key: "/team",
    label: "Nhân sự",
    icon: <IdcardOutlined />,
    order: 7,
    requiresAuth: true,
  },

  children: [
    {
      path: "", 
      element: <TeamIndex />,
      meta: {
        label: "Danh sách",
        key: "/team",
      }
    },
    {
      path: "roles", 
      element: <RolesIndex />,
      meta: {
        label: "Vai trò",
        key: "/team/roles",
      }
    }
  ]
};

export default teamRouter;