<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";

const systemStore = useSystemStoreWithOut();
const { warehouseList } = storeToRefs(systemStore);
const emits = defineEmits(["handleSearch"]);
let searchForm = ref({
  adjustType: "",
  adjustCode: "",
  warehouseCode: "",
  beginDate: "",
  endDate: ""
});
const dateArea = ref([]);

let handleReset = () => {
  searchForm.value = {
    adjustType: "",
    adjustCode: "",
    warehouseCode: "",
    beginDate: "",
    endDate: ""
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

const addData = () => {
  router.push({
    name: "warehouseInventoryAdjustAddDetail"
  });
};

const exportData = () => {};

defineExpose({
  getForm: () => searchForm.value
});
</script>

<template>
  <header class="header flex-row w-full wrapper-form">
    <div class="header_left flex-1">
      <el-form class="form" :model="searchForm" inline>
        <div class="inline-flex mb-[16px]">
          <el-form-item label="调整类型" prop="adjustType">
            <el-select
              v-model="searchForm.adjustType"
              placeholder="请输入"
              clearable
            >
              <el-option :value="1" label=" 物料报废" />
            </el-select>
          </el-form-item>
          <el-form-item label="仓库名称" prop="warehouseCode">
            <el-select v-model="searchForm.warehouseCode" clearable placeholder="全部">
              <el-option
                v-for="(item, index) in warehouseList"
                :key="index"
                :value="item.warehouseCode"
                :label="item.warehouseName"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="调整时间">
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
        </div>
        <div class="inline-flex mb-[16px]">
          <el-form-item label="调整单号" prop="adjustCode">
            <el-input v-model="searchForm.adjustCode" placeholder="请输入" />
          </el-form-item>
          <el-button type="primary" @click="emits('handleSearch')"
            >查询</el-button
          >
          <el-button @click="handleReset">重置</el-button>
        </div>
      </el-form>
    </div>
    <div class="header_right">
      <el-button class="block add-btn" @click.prevent.stop="addData">+ &nbsp;新增</el-button>
      <!-- <el-button class="block" @click.prevent.stop="exportData"
        ><svg-icon name="download" size="16" />导出</el-button
      > -->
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
      :deep(.el-form-item) {
        margin-bottom: 0;
      }
    }
  }

  .header_right {
    display: flex;
    flex-wrap: wrap;
    flex-direction: column;
    align-items: flex-end;
    justify-content: flex-end;
    height: 100%;
    .add-btn {
      margin-bottom: 16px;
    }

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }
}
</style>
