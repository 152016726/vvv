<script setup lang="ts">
import { getConfig } from "@/config";
import { useSystemStore } from "@/store/modules/system";
import { storeToRefs } from "pinia";
const systemStore = useSystemStore();
const { isShowBottom } = storeToRefs(systemStore);

const TITLE = getConfig("Title");
</script>

<template>
  <footer
    v-if="isShowBottom"
    class="layout-footer text-[rgba(0,0,0,0.6)] dark:text-[rgba(220,220,242,0.8)]"
  >
    Copyright © 2020-present
    <a
      class="hover:text-primary"
      href="https://github.com/pure-admin"
      target="_blank"
    >
      &nbsp;Copyright @ 2025-2035 ChengYi. All Rights Reserved
    </a>
  </footer>
</template>

<style lang="scss" scoped>
.layout-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 16px 0;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
}
</style>
