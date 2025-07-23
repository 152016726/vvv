<script lang="ts" setup>
import { ref } from "vue"
import addMaterial from "./components/addMaterial.vue"

const emits = defineEmits(["addDom"]);

const addMaterialRef = ref(null);

const setDialogVisible = () => {
    addMaterialRef.value.dialogVisible = true;
}

const addDom = (row: any) => {
    emits("addDom", row);
}
</script>
<template>
<div class="wrapper-operation flex flex-row justify-between pb-[16px]">
    <p class="text-[16px] font-bold">物料明细</p>
</div>
</template>