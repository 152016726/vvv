const Layout = () => import("@/layout/index.vue");

export default [
  {
    path: "/purchase",
    component: Layout,
    redirect: "/purchase/apply",
    meta: {
      icon: "ep/home-filled",
      title: "采购管理",
      showLink: true
    },
    children: [
      {
        path: "/purchase/apply",
        name: "purchaseApply",
        component: () => import("@/views/purchase/purchaseApply/index.vue"),
        meta: {
          title: "采购申请",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/purchase/applyDetail",
        name: "purchaseApplyDetail",
        component: () => import("@/views/purchase/purchaseApplyDetail/index.vue"),
        meta: {
          title: "新增采购申请",
          showLink: false,
          keepAlive: true,
          activePath: "/purchase/apply"
        }
      },
      {
        path: "/purchase/purchaseApplyWatchDetail",
        name: "purchaseApplyWatchDetail",
        component: () => import("@/views/purchase/purchaseApplyWatchDetail/index.vue"),
        meta: {
          title: "采购申请详情",
          showLink: false,
          keepAlive: true,
          activePath: "/purchase/apply"
        }
      },
      {
        path: "/purchase/order",
        name: "purchaseOrder",
        component: () => import("@/views/purchase/purchaseOrder/index.vue"),
        meta: {
          title: "采购订单",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/purchase/deliveryDetail",
        name: "purchaseDeliveryDetail",
        component: () =>
          import(
            "@/views/purchase/purchaseOrder/purchaseDeliveryDetail/index.vue"
          ),
        meta: {
          title: "订单发货",
          showLink: false,
          keepAlive: true,
          activePath: "/purchase/order"
        }
      },
      {
        path: "/purchase/detail",
        name: "purchaseDetail",
        component: () =>
          import("@/views/purchase/purchaseOrder/purchaseDetail/index.vue"),
        meta: {
          title: "采购订单详情",
          showLink: false,
          keepAlive: true,
          activePath: "/purchase/order"
        }
      },
      {
        path: "/purchase/editDetail",
        name: "purchaseEditDetail",
        component: () =>
          import("@/views/purchase/purchaseOrder/purchaseEditDetail/index.vue"),
        meta: {
          title: "订单修改",
          showLink: false,
          keepAlive: true,
          activePath: "/purchase/order"
        }
      },
      {
        path: "/purchase/inbound",
        name: "purchaseInbound",
        component: () => import("@/views/purchase/purchaseInbound/index.vue"),
        meta: {
          title: "采购入库",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/purchase/inboundPage",
        name: "purchaseInboundPage",
        component: () => import("@/views/purchase/purchaseInbound/purchaseInboundPage/index.vue"),
        meta: {
          title: "采购入库详情",
          showLink: false,
          keepAlive: true,
          activePath: "/purchase/inbound"
        }
      },
      {
        path: "/purchase/inboundAddDetail",
        name: "purchaseInboundAddDetail",
        component: () => import("@/views/purchase/purchaseInbound/purchaseInboundAddDetail/index.vue"),
        meta: {
          title: "新增采购入库",
          showLink: false,
          keepAlive: true,
          activePath: "/purchase/inbound"
        }
      },
      {
        path: "/purchase/outbound",
        name: "purchaseOutbound",
        component: () => import("@/views/purchase/purchaseOutbound/index.vue"),
        meta: {
          title: "退供出库",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/purchase/outboundPage",
        name: "purchaseOutboundPage",
        component: () => import("@/views/purchase/purchaseOutbound/purchaseOutboundPage/index.vue"),
        meta: {
          title: "退供出库详情",
          showLink: false,
          keepAlive: true,
          activePath: "/purchase/outbound"
        }
      },
      {
        path: "/purchase/outboundAddDetail",
        name: "purchaseOutboundAddDetail",
        component: () => import("@/views/purchase/purchaseOutbound/purchaseOutboundAddDetail/index.vue"),
        meta: {
          title: "新增退供出库",
          showLink: false,
          keepAlive: true,
          activePath: "/purchase/outbound"
        }
      }
    ]
  }
] satisfies Array<RouteConfigsTable>;
