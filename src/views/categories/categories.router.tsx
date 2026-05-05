import { FolderOpenOutlined } from "@ant-design/icons";
import React from "react";
import { AdminRouterItem } from "../../router";

const CategoryIndex = React.lazy(() => import("./index"));

export const categoriesRouter: AdminRouterItem = {
  path: "/categories", 
  element: <CategoryIndex />,
  meta: {
    key: "/categories",     
    label: "Danh mục",    
    icon: <FolderOpenOutlined />, // Icon thư mục
    order: 3,             // Đứng dưới Sản phẩm (order: 2)
    requiresAuth: true,   
  },
};

export default categoriesRouter;