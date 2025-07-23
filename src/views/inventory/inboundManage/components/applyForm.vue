<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";

const systemStore = useSystemStoreWithOut();
const { warehouseList } = storeToRefs(systemStore);
const dateArea = ref([]);
const props = defineProps({
  inboundTypeList: {
    type: Array,
    default: () => []
  }
});
const emits = defineEmits(["handleSearch"]);
let searchForm = ref({
  inboundType: "",
  warehouseCode: "",
  inboundCode: "",
  relateOrderCode: "",
  beginDate: "",
  endDate: ""
});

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

let handleReset = () => {
  searchForm.value = {
    inboundType: "",
    warehouseCode: "",
    inboundCode: "",
    relateOrderCode: "",
    beginDate: "",
    endDate: ""
  };
  emits("handleSearch");
};

let addNewCostomer = () => {
  router.push({
    name: "inboundAddDetail"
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
        <div class="inline-flex">
          <el-form-item label="入库类型" prop="inboundType">
            <el-select v-model="searchForm.inboundType" placeholder="请选择" clearable>
              <el-option
                v-for="item in props.inboundTypeList"
                :key="item.dictLabelValue"
                :label="item.dictLabelName"
                :value="item.dictLabelValue"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="入库仓库名称" prop="warehouseCode">
            <el-select
              v-model="searchForm.warehouseCode"
              placeholder="请输入"
              filterable
              clearable
            >
              <el-option
                v-for="(item, index) in warehouseList"
                :key="index"
                :value="item.warehouseCode"
                :label="item.warehouseName"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="入库日期" prop="beginDate">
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
        <div class="inline-flex">
          <el-form-item label="入库单号" prop="inboundCode">
            <el-input v-model="searchForm.inboundCode" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="入库关联单号" prop="relateOrderCode">
            <el-input
              v-model="searchForm.relateOrderCode"
              placeholder="请输入"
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
