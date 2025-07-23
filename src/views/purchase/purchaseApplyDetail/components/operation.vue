<script lang="ts" setup>
import { ref } from "vue";
import addMaterial from "./components/addMaterial.vue";

const emits = defineEmits(["addDom"]);

const props = defineProps({
  disabled: {
    type: Boolean,
    default: false
  }
});

const addMaterialRef = ref(null);

const setDialogVisible = () => {
  addMaterialRef.value.toggleVisible();
};

// 添加物料
const addDom = (row: any) => {
  emits("addDom", row, setDialogVisible);
};
</script>
<template>
  <div
    class="wrapper-operation flex flex-row justify-between"
    :class="disabled ? 'pb-[16px]' : 'pb-[4px]'"
  >
    <p class="text-[16px] font-bold">采购产品明细</p>
    <el-button v-if="!disabled" @click="setDialogVisible"
      >+&nbsp;新增采购物料</el-button
    >
    <addMaterial v-if="!disabled" ref="addMaterialRef" @addDom="addDom" />
  </div>
</template>
<style lang="scss" scoped></style>
