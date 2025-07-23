<script setup lang="ts">
import MenuFold from "@iconify-icons/ri/menu-fold-fill";
import MenuUnfold from "@iconify-icons/ri/menu-unfold-fill";
import { onMounted, ref } from "vue";

import Personal from "@/assets/header_nav_icon/Personal.svg?component";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
</script>

<template>
  <div class="box">
    <div class="icon">
      <component :is="useRenderIcon(Personal)" class="icon" />
    </div>

    <a class="text">个人工作台</a>
  </div>
</template>

<style lang="scss" scoped>
.box {
  display: flex;
  float: left;
  align-items: center;
  justify-content: center;
  height: 50px;
  cursor: pointer;
  margin-right: 8px;
  padding-left: 10px;
  padding-right: 10px;

  &:hover {
    background-color: #f6f6f6;
  }

  .icon {
    display: flex;
  }

  .text {
    margin-left: 8px;
    display: flex;
    font-size: 14px;
    transition: var(--el-transition-color);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--el-text-color-regular);
    font-weight: 400;
  }
}
</style>
