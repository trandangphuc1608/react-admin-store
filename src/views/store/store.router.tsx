import React, { Suspense } from "react";
import { AdminRouterItem } from "../../router";
import { Spin } from "antd";
import ClientLayout from "../../components/client-layout";

// KHAI BÁO LAZY LOAD CHO ĐỒNG BỘ NÈ:
const StoreHomePage = React.lazy(() => import("./index"));
const ProductDetailPage = React.lazy(() => import("./detail"));
const CartPage = React.lazy(() => import("./cart")); 
const PaymentReturnPage = React.lazy(() => import("./payment-return"));
const ClientOrdersPage = React.lazy(() => import("./order"));

export const storeRouter: AdminRouterItem = {
  path: "/store",
  element: <ClientLayout />,
  meta: { 
    hideInMenu: true 
  },
  children: [
    { 
      path: "", 
      element: <Suspense fallback={<Spin />}><StoreHomePage /></Suspense> 
    },
    { 
      path: "product/:id", 
      element: <Suspense fallback={<Spin />}><ProductDetailPage /></Suspense> 
    },
    { 
      path: "cart", 
      element: <Suspense fallback={<Spin />}><CartPage /></Suspense> 
    },
    {
      path: 'payment-return',
      element: <Suspense fallback={<Spin />}><PaymentReturnPage /></Suspense>,
    },
    {
      path: 'orders',
      element: <Suspense fallback={<Spin />}><ClientOrdersPage /></Suspense>,
    },
  ]
};

export default storeRouter;