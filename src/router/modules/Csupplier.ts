const Layout = () => import("@/layout/index.vue");

export default [
  {
    path: "/supplier",
    component: Layout,
    redirect: "/supplier/supplierFile",
    meta: {
      icon: "ep/home-filled",
      title: "供应商管理",
      showLink: true
    },
    children: [
      {
        path: "/supplier/supplierFile",
        name: "supplierFile",
        component: () => import("@/views/supplier/supplierFile/index.vue"),
        meta: {
          title: "供应商档案",
          showLink: true,
          keepAlive: true,
          showParent: true
        }
      }
    ]
  }
] satisfies Array<RouteConfigsTable>;
