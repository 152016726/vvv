<script setup lang="ts">
import { ref } from "vue";
import { useVModel } from "@vueuse/core";
import { getProduceTaskStatusStatistics } from "@/api/produceTask";

const props = defineProps({
  status: {
    type: [Number, String],
    default: ""
  }
});
const emits = defineEmits(["setStatus", "update:status"]);
const tab = useVModel(props, "status", emits);
const notCompleteNum = ref(0);
const completeNum = ref(0);

const setStatus = (val: any) => {
  emits("setStatus", val);
};

const getStatusStatistics = () => {
  getProduceTaskStatusStatistics().then(res => {
    notCompleteNum.value = res.data.notCompleteNum;
    completeNum.value = res.data.completeNum;
  });
};

defineExpose({
  getStatusStatistics
});
</script>

<template>
  <header class="wrapper-operation flex flex-row w-full justify-between">
    <div class="header_left flex flex-row items-center mb-[8px]">
      <span class="text-[14px] text-[rgba(0,0,0,0.6)] mr-[8px]">到货状态</span>
      <el-radio-group v-model="tab" @change="setStatus">
        <el-radio-button :value="''">全部</el-radio-button>
        <el-radio-button :value="1">未完成({{ notCompleteNum }})</el-radio-button>
        <el-radio-button :value="2">已完成({{ completeNum }})</el-radio-button>
      </el-radio-group>
    </div>
  </header>
</template>
