const Layout = () => import("@/layout/index.vue");

export default [
  {
    path: "/plan",
    component: Layout,
    redirect: "/plan/purchasePlan",
    meta: {
      icon: "ep/home-filled",
      title: "计划管理",
      showLink: true
    },
    children: [
      {
        path: "/plan/materialPlan",
        name: "materialPlan",
        component: () => import("@/views/planManage/materialPlan/index.vue"),
        meta: {
          title: "物料需求计划",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/plan/materialPlanAddDetail",
        name: "materialPlanAddDetail",
        component: () =>
          import(
            "@/views/planManage/materialPlan/materialPlanAddDetail/index.vue"
          ),
        meta: {
          title: "新增需求计划",
          showLink: false,
          keepAlive: true,
          activePath: "/plan/materialPlan"
        }
      },
      {
        path: "/plan/materialPlanRecordPage",
        name: "materialPlanRecordPage",
        component: () =>
          import("@/views/planManage/materialPlan/materialPlanRecordPage/index.vue"),
        meta: {
          title: "执行记录",
          showLink: false,
          keepAlive: true,
          activePath: "/plan/materialPlan"
        }
      },
      {
        path: "/plan/materialPlanRecordDetail",
        name: "materialPlanRecordDetail",
        component: () =>
          import("@/views/planManage/materialPlan/materialPlanRecordDetail/index.vue"),
        meta: {
          title: "计划详情",
          showLink: false,
          keepAlive: true,
          activePath: "/plan/materialPlan"
        }
      },
      {
        path: "/plan/materialPlanRestartDetail",
        name: "materialPlanRestartDetail",
        component: () =>
          import("@/views/planManage/materialPlan/materialPlanRestartDetail/index.vue"),
        meta: {
          title: "重新执行",
          showLink: false,
          keepAlive: true,
          activePath: "/plan/materialPlan"
        }
      },
      {
        path: "/plan/producePlan",
        name: "producePlan",
        component: () => import("@/views/planManage/producePlan/index.vue"),
        meta: {
          title: "生产计划",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/plan/producePlanPage",
        name: "producePlanPage",
        component: () =>
          import("@/views/planManage/producePlan/producePlanPage/index.vue"),
        meta: {
          title: "生产计划详情",
          showLink: false,
          keepAlive: true,
          activePath: "/plan/producePlan"
        }
      },
      {
        path: "/plan/purchasePlan",
        name: "purchasePlan",
        component: () => import("@/views/planManage/purchasePlan/index.vue"),
        meta: {
          title: "采购计划",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      },
      {
        path: "/plan/purchasePlanPage",
        name: "purchasePlanPage",
        component: () =>
          import("@/views/planManage/purchasePlan/purchasePlanPage/index.vue"),
        meta: {
          title: "采购计划详情",
          showLink: false,
          keepAlive: true,
          activePath: "/plan/purchasePlan"
        }
      },
      {
        path: "/plan/inventoryPlan",
        name: "inventoryPlan",
        component: () => import("@/views/planManage/inventoryPlan/index.vue"),
        meta: {
          title: "盘点计划",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      }
    ]
  }
] satisfies Array<RouteConfigsTable>;
