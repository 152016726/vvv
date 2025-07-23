<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";

const systemStore = useSystemStoreWithOut();
const { warehouseList } = storeToRefs(systemStore);
const emits = defineEmits(["handleSearch"]);

defineProps({
  stockStatusList: {
    type: Array,
    default: () => []
  }
});
let searchForm = ref({
  stocktakingCode: "",
  planCode: "",
  warehouseCode: "",
  status: "",
  beginDate: "",
  endDate: ""
});
const dateArea = ref([]);

let handleReset = () => {
  searchForm.value = {
    stocktakingCode: "",
    planCode: "",
    warehouseCode: "",
    status: "",
    beginDate: "",
    endDate: ""
  };
  emits("handleSearch");
};

let addNewCostomer = () => {
  router.push({
    name: "inventoryCountAddDetail"
  });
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

defineExpose({
  getForm: () => searchForm.value
});
</script>

<template>
  <header class="header flex-row w-full wrapper-form">
    <div class="header_left flex-1">
      <el-form class="form" :model="searchForm" inline>
        <div class="inline-flex mb-[16px]">
          <el-form-item label="盘点单号" prop="planCode">
            <el-input v-model="searchForm.planCodede" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="盘点单编号" prop="stocktakingCode">
            <el-input
              v-model="searchForm.stocktakingCode"
              placeholder="请输入"
            />
          </el-form-item>
          <el-form-item label="盘点仓库" prop="warehouseCode">
            <el-select v-model="searchForm.warehouseCode" placeholder="请输入" clearable>
              <el-option
                v-for="(item, index) in warehouseList"
                :key="index"
                :value="item.warehouseCode"
                :label="item.warehouseName"
              />
            </el-select>
          </el-form-item>
        </div>
        <el-form-item label="盘点状态" prop="status">
          <el-select v-model="searchForm.warehouseCode" placeholder="请输入" clearable>
            <el-option
              v-for="(item, index) in stockStatusList"
              :key="index"
              :value="item.dictLabelValue"
              :label="item.dictLabelName"
            />
          </el-select>
        </el-form-item>
        <div class="inline-flex mb-[16px]">
          <el-form-item label="盘点日期" prop="beginDate">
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
    <div class="header_right">
      <el-button @click.prevent.stop="addNewCostomer">
        <span>+ </span>&nbsp;新增
      </el-button>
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
    align-items: flex-end;
    justify-content: flex-end;
    height: 100%;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }
}
</style>
