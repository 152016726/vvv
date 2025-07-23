import App from "./App.vue";
import router from "./router";
import { setupStore } from "@/store";
import { getPlatformConfig } from "./config";
import { MotionPlugin } from "@vueuse/motion";
import { createApp, type Directive } from "vue";

import { useElementPlus } from "@/plugins/elementPlus";
// 导入公共样式
import { injectResponsiveStorage } from "@/utils/responsive";
import { registerGlobComp } from '@/icons' // icons
// 引入重置样式
import "./style/reset.scss";
// 一定要在main.ts中导入tailwind.css，防止vite每次hmr都会请求src/style/index.scss整体css文件导致热更新慢的问题
import "./style/tailwind.css";
// 导入字体图标
import "./assets/iconfont/iconfont.js";
import "./assets/iconfont/iconfont.css";

import "element-plus/dist/index.css";
import "@/style/element-variarbles.scss";
import "./rem";
import "./style/index.scss";

const app = createApp(App);

// 自定义指令
import * as directives from "@/directives";
Object.keys(directives).forEach(key => {
  app.directive(key, (directives as { [key: string]: Directive })[key]);
});

// 全局注册@iconify/vue图标库
import {
  IconifyIconOffline,
  IconifyIconOnline,
  FontIcon
} from "./components/ReIcon";
app.component("IconifyIconOffline", IconifyIconOffline);
app.component("IconifyIconOnline", IconifyIconOnline);
app.component("FontIcon", FontIcon);

// 将components里的部分组件注册成为全局组件
registerGlobComp(app);

// 全局注册按钮级别权限组件
import { Auth } from "@/components/ReAuth";
import { Perms } from "@/components/RePerms";
app.component("Auth", Auth);
app.component("Perms", Perms);

// 全局注册vue-tippy
import "tippy.js/dist/tippy.css";
import "tippy.js/themes/light.css";
import VueTippy from "vue-tippy";
app.use(VueTippy, { directive: "tippy", component: "tippy" }); // => v-tippy <tippy/>

// 性能优化：异步初始化应用
getPlatformConfig(app).then(async config => {
  setupStore(app);
  app.use(router);
  
  // 预加载关键路由
  await router.isReady();
  
  injectResponsiveStorage(app, config);
  app.use(MotionPlugin).use(useElementPlus);
  
  // 使用 requestIdleCallback 在浏览器空闲时挂载应用
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      app.mount("#app");
    });
  } else {
    // 降级处理
    setTimeout(() => {
      app.mount("#app");
    }, 0);
  }
});
