<script setup lang="ts">
import { ref } from "vue";
import bulkDeliveryDialog from "./components/bulkDeliveryDialog.vue";

const emits = defineEmits(["setDelivery"]);
const tab = ref(1);
const dialogRef = ref(null);

// 选择项变化时的处理
const clickInventory = () => {
  dialogRef.value.toggleVisible();
};

defineExpose({
  tab: tab.value
});
</script>

<template>
  <header class="wrapper-operation flex flex-row w-full justify-between">
    <div class="header_left flex flex-row items-center mb-[8px]">
      <span class="text-[14px] text-[rgba(0,0,0,0.6)] mr-[8px]">到货状态</span>
      <el-radio-group v-model="tab">
        <el-radio-button :value="1">全部</el-radio-button>
        <el-radio-button :value="2">未入库</el-radio-button>
        <el-radio-button :value="3">部分入库</el-radio-button>
        <el-radio-button :value="4">已入库</el-radio-button>
      </el-radio-group>
    </div>
    <el-button @click="clickInventory">批量发货</el-button>
    <bulkDeliveryDialog
      ref="dialogRef"
      @setCode="opt => emits('setDelivery', opt)"
    />
  </header>
</template>
