const Layout = () => import("@/layout/index.vue");

export default [
  {
    path: "/produce",
    component: Layout,
    redirect: "/produce/produceTask",
    meta: {
      icon: "ep/home-filled",
      title: "生产管理",
      showLink: true
    },
    children: [
      {
        path: "/produce/produceTask",
        name: "produceTask",
        component: () => import("@/views/produce/produceTask/index.vue"),
        meta: {
          title: "生产任务",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/produce/produceTaskAddDetail",
        name: "produceTaskAddDetail",
        component: () => import("@/views/produce/produceTask/produceTaskAddDetail/index.vue"),
        meta: {
          title: "新增生产任务",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/produceTask"
        }
      },
      {
        path: "/produce/produceTaskPage",
        name: "produceTaskPage",
        component: () => import("@/views/produce/produceTask/produceTaskPage/index.vue"),
        meta: {
          title: "生产任务明细",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/produceTask"
        }
      },
      {
        path: "/produce/producePick",
        name: "producePick",
        component: () => import("@/views/produce/producePick/index.vue"),
        meta: {
          title: "生产领料申请",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/produce/producePickAddDetail",
        name: "producePickAddDetail",
        component: () => import("@/views/produce/producePick/producePickAddDetail/index.vue"),
        meta: {
          title: "新增领料申请单",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/producePick"
        }
      },
      {
        path: "/produce/producePickPage",
        name: "producePickPage",
        component: () => import("@/views/produce/producePick/producePickPage/index.vue"),
        meta: {
          title: "领料申请单详情",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/producePick"
        }
      },
      {
        path: "/produce/produceReturn",
        name: "produceReturn",
        component: () => import("@/views/produce/produceReturn/index.vue"),
        meta: {
          title: "生产退料申请",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/produce/produceReturnAddDetail",
        name: "produceReturnAddDetail",
        component: () => import("@/views/produce/produceReturn/produceReturnAddDetail/index.vue"),
        meta: {
          title: "新增退料申请单",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/produceReturn"
        }
      },
      {
        path: "/produce/produceReturnPage",
        name: "produceReturnPage",
        component: () => import("@/views/produce/produceReturn/produceReturnPage/index.vue"),
        meta: {
          title: "退料申请单详情",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/produceReturn"
        }
      },
      {
        path: "/produce/produceInbound",
        name: "produceInbound",
        component: () => import("@/views/produce/produceInbound/index.vue"),
        meta: {
          title: "生产入库",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/produce/produceInboundPage",
        name: "produceInboundPage",
        component: () => import("@/views/produce/produceInbound/produceInboundPage/index.vue"),
        meta: {
          title: "生产入库详情",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/produceInbound"
        }
      },
      {
        path: "/produce/produceInboundAddDetail",
        name: "produceInboundAddDetail",
        component: () => import("@/views/produce/produceInbound/produceInboundAddDetail/index.vue"),
        meta: {
          title: "新增生产入库",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/produceInbound"
        }
      },
      {
        path: "/produce/produceSale",
        name: "produceSale",
        component: () => import("@/views/produce/produceSale/index.vue"),
        meta: {
          title: "销售出库",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/produce/produceSalePage",
        name: "produceSalePage",
        component: () => import("@/views/produce/produceSale/produceSalePage/index.vue"),
        meta: {
          title: "销售出库详情",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/produceSale"
        }
      },
      {
        path: "/produce/produceSaleAddDetail",
        name: "produceSaleAddDetail",
        component: () => import("@/views/produce/produceSale/produceSaleAddDetail/index.vue"),
        meta: {
          title: "新增销售出库",
          showLink: false,
          keepAlive: true,
          activePath: "/produce/produceSale"
        }
      }
    ]
  }
] satisfies Array<RouteConfigsTable>;