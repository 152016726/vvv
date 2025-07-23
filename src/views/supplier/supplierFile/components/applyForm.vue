<script setup lang="ts">
import { ref } from "vue";
import supplierFileDialog from "./supplierFileDialog.vue";
import { useMessage } from "@/hooks/useMessage";

const { createNotification } = useMessage();
const emits = defineEmits(["handleSearch"]);
let searchForm = ref({
  supplierName: "", // 供应商名称
  supplierType: "", // 类型
  status: "" // 是否合作
});

const visible = ref(false);

let handleReset = () => {
  searchForm.value = {
    supplierName: "", // 供应商名称
    supplierType: "", // 类型
    status: "" // 是否合作
  };
  emits("handleSearch");
};

let addNewCostomer = () => {
  visible.value = true;
};

defineExpose({
  getForm: () => searchForm.value
});
</script>

<template>
  <header class="header flex-row w-full wrapper-form">
    <div class="header_left flex-1">
      <el-form class="form" :model="searchForm" inline>
        <div class="inline-flex">
          <el-form-item label="供应商名称" prop="supplierName">
            <el-input v-model="searchForm.supplierName" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="类型" prop="supplierType">
            <el-select v-model="searchForm.supplierType" placeholder="请输入" clearable>
              <el-option :value="1" label="法人" />
              <el-option :value="2" label="个体户" />
              <el-option :value="3" label="个人" />
            </el-select>
          </el-form-item>
          <el-form-item label="是否合作" prop="status">
            <el-select v-model="searchForm.status" placeholder="请输入" clearable>
              <el-option :value="1" label="是" />
              <el-option :value="2" label="否" />
            </el-select>
          </el-form-item>
        </div>
        <div class="inline-flex">
          <el-button type="primary" @click="emits('handleSearch')">
            查询
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </el-form>
    </div>
    <div class="header_right">
      <el-button @click.prevent.stop="addNewCostomer"
        ><span>+ </span>&nbsp;新增</el-button
      >
    </div>
    <supplierFileDialog
      v-model:visible="visible"
      isAdd
      @submit="emits('handleSearch')"
    />
  </header>
</template>

<style scoped lang="scss">
.header {
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-start;
  padding-bottom: 16px;

  .header_left {
    display: flex;
    align-items: center;
    height: 100%;

    .form {
      width: 100%;
    }
  }

  .header_right {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: flex-end;
    height: 100%;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }
}
</style>
