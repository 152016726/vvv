<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";

const emits = defineEmits(["handleSearch"]);
const searchForm = ref({
  stockAbnormalCode: "",
  beginDate: "",
  endDate: "",
});
const dateArea = ref([]);

let handleReset = () => {
  searchForm.value = {
    stockAbnormalCode: "",
    beginDate: "",
    endDate: "",
  };
  emits("handleSearch");
};

// 日期更改
const dateChange = (value: []) => {
  if (!value) {
    searchForm.value.beginDate = "";
    searchForm.value.endDate = "";
  } else {
    searchForm.value.beginDate = dateArea.value[0];
    searchForm.value.endDate = dateArea.value[1];
  }
};

// 导出
const exportData = () => {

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
          <el-form-item label="库存异动单号" prop="stockAbnormalCode">
            <el-input
              v-model="searchForm.stockAbnormalCode"
              placeholder="请输入"
            />
          </el-form-item>
          <el-form-item label="创建日期">
            <el-date-picker
              v-model="dateArea"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              @change="dateChange"
            />
          </el-form-item>
          <el-button type="primary" @click="emits('handleSearch')"
          >查询</el-button
          >
          <el-button @click="handleReset">重置</el-button>
        </div>
      </el-form>
    </div>
    <!-- <div class="header_right">
      <el-button @click.prevent.stop="exportData"
        ><svg-icon name="download" size="16" /> &nbsp;导出</el-button
      >
    </div> -->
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
