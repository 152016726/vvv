<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { getDictList } from "@/api/dict";

const systemStore = useSystemStoreWithOut();
const { warehouseList } = storeToRefs(systemStore);
const emits = defineEmits(["handleSearch"]);
let searchForm = ref({
  boundCode: "",
  boundType: "",
  warehouseCode: "",
  relateOrderCode: "",
  beginDate: "",
  endDate: ""
});
const dateArea = ref([]);
const boundTypeList = ref([]);

const getBoundTypeList = () => {
  getDictList({ dictCode: "BOUND_TYPE" }).then((res: any) => {
    boundTypeList.value = res.data || [];
  });
};

onMounted(() => {
  getBoundTypeList();
});

let handleReset = () => {
  searchForm.value = {
    boundCode: "",
    boundType: "",
    warehouseCode: "",
    relateOrderCode: "",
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
          <el-form-item label="仓库名称" prop="warehouseCode">
            <el-select v-model="searchForm.warehouseCode" placeholder="请输入" clearable>
              <el-option
                v-for="(item, index) in warehouseList"
                :key="index"
                :value="item.warehouseCode"
                :label="item.warehouseName"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="出入库类型" prop="boundType">
            <el-select v-model="searchForm.boundType" placeholder="全部" clearable>
              <el-option
                v-for="(item, index) in boundTypeList"
                :key="index"
                :value="item.dictLabelValue"
                :label="item.dictLabelName"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="出入库单号" prop="boundCode">
            <el-input v-model="searchForm.boundCode" placeholder="请输入" />
          </el-form-item>
        </div>
        <el-form-item label="关联单号" prop="relateOrderCode">
          <el-input v-model="searchForm.relateOrderCode" placeholder="请输入" />
        </el-form-item>
        <div class="inline-flex mb-[16px]">
          <el-form-item label="出入库日期" prop="beginDate">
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
