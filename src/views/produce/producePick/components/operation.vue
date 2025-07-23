<script setup lang="ts">
import { ref } from "vue";
import { useVModel } from "@vueuse/core";

const props = defineProps({
  status: {
    type: [Number, String],
    default: ""
  }
});
const emits = defineEmits(["setStatus", "update:status"]);
const tab = useVModel(props, "status", emits);

const setStatus = (val: any) => {
  emits("setStatus", val);
};

defineExpose({
  tab: tab.value
});
</script>

<template>
  <header class="wrapper-operation flex flex-row w-full justify-between">
    <div class="header_left flex flex-row items-center mb-[8px]">
      <span class="text-[14px] text-[rgba(0,0,0,0.6)] mr-[8px]">出库状态</span>
      <el-radio-group v-model="tab" @change="setStatus">
        <el-radio-button :value="''">全部</el-radio-button>
        <el-radio-button :value="0">待出库</el-radio-button>
        <el-radio-button :value="1">部分出库</el-radio-button>
        <el-radio-button :value="2">已完成</el-radio-button>
      </el-radio-group>
    </div>
  </header>
</template>
