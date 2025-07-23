<script lang="ts" setup>
import { ref } from "vue";

const emits = defineEmits(["handleSearch"]);

const form = ref({
  materialCode: "",
  materialName: ""
});

const formRef = ref(null);

const handleReset = () => {
  formRef.value.resetFields();
};
defineExpose({
  getForm: () => form.value
});
</script>
<template>
  <div class="wrapper-operation flex flex-row justify-between pb-[16px]">
    <p class="text-[16px] font-bold">生产产品明细</p>
  </div>
</template>
<style lang="scss" scoped></style>
