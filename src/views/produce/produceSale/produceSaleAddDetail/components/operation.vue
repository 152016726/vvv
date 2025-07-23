<script lang="ts" setup>
import { ref } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);
const emits = defineEmits(["handleSearch"]);

const form = ref({
  materialCode: "",
  materialName: "",
  customerName: ""
});

defineExpose({
  getForm: () => form.value
});
</script>
<template>
  <div class="wrapper-operation">
    <div class="flex flex-row justify-between pb-[16px]">
      <p class="text-[16px] font-bold">物料明细</p>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.wrapper-operation {
  overflow: hidden;
}
</style>
