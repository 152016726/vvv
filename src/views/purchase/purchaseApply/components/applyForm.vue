<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";

const emits = defineEmits(["handleSearch"]);
let searchForm = ref({
  applyCode: "",
  planCode: "",
  beginDate: "",
  endDate: ""
});

let handleReset = () => {
  searchForm.value.applyCode = "";
  searchForm.value.planCode = "";
  searchForm.value.beginDate = "";
  searchForm.value.endDate = "";
  emits("handleSearch");
};

let addNewCostomer = () => {
  router.push({
    name: "purchaseApplyDetail"
  });
};

defineExpose({
  getForm: () => searchForm.value
});
</script>

<template>
  <header class="header flex-row w-full wrapper-form">
    <div class="header_left flex-1">
      <el-form class="form" :model="searchForm" inline>
        <div class="inline-flex flex-wrap">
          <el-form-item label="采购申请单号" prop="applyCode">
            <el-input v-model="searchForm.applyCode" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="采购计划单号" prop="planCode">
            <el-input v-model="searchForm.planCode" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="创建开始日期" prop="beginDate">
            <el-date-picker
              v-model="searchForm.beginDate"
              placeholder="请选择"
              type="date"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <div class="inline-flex">
            <el-form-item label="创建结束日期" prop="endDate">
              <el-date-picker
                v-model="searchForm.endDate"
                placeholder="请选择"
                type="date"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-button type="primary" @click="emits('handleSearch')"
              >查询</el-button
            >
            <el-button @click="handleReset">重置</el-button>
          </div>
        </div>
      </el-form>
    </div>
    <div class="header_right">
      <el-button @click.prevent.stop="addNewCostomer"
        ><span>+ </span>&nbsp;新增</el-button
      >
    </div>
  </header>
</template>

<style scoped lang="scss">
.header {
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-start;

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
