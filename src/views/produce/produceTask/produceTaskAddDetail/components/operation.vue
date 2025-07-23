<script lang="ts" setup>
import { ref } from "vue";

const emits = defineEmits(["handleSearch"]);

const form = ref({
  customerName: "",
  materialCode: "",
  materialName: ""
});
const formRef = ref(null);

const handleReset = () => {
  formRef.value.resetFields();
};

const handleSearch = () => {
  emits("handleSearch", form.value);
};

defineExpose({
  getForm: () => form.value
});
</script>
<template>
  <div class="wrapper-operation">
    <div class="flex flex-row justify-between pb-[16px]">
      <p class="text-[16px] font-bold">生产产品明细</p>
    </div>
    <div class="flex flex-row justify-between">
      <el-form ref="formRef" class="pr-[30px] mb-[-16px]" :model="form" inline>
        <el-form-item label="客户名称" prop="customerName">
          <el-input v-model="form.customerName" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="物料编码" prop="materialCode">
          <el-input v-model="form.materialCode" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="form.materialName" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <div class="inline-flex mb-[8px]">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
</style>
