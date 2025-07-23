<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { getSupplierList } from "@/api/supplier";

const emits = defineEmits(["handleSearch"]);
let searchForm = ref({
  outboundCode: "",
  purchaseOrderCode: "",
  supplierCode: "",
  supplierName: "",
  beginDate: "",
  endDate: ""
});

const dateArea = ref([]);
const supplierList = ref([]);

let handleReset = () => {
  searchForm.value.outboundCode = "";
  searchForm.value.purchaseOrderCode = "";
  searchForm.value.supplierCode = "";
  searchForm.value.supplierName = "";
  searchForm.value.beginDate = "";
  searchForm.value.endDate = "";
  emits("handleSearch");
};

let addNewCostomer = () => {
  router.push({
    name: "purchaseOutboundAddDetail"
  });
};

const dateChange = (value: []) => {
  if (!value) {
    searchForm.value.beginDate = "";
    searchForm.value.endDate = "";
  } else {
    searchForm.value.beginDate = dateArea.value[0];
    searchForm.value.endDate = dateArea.value[1];
  }
};

onMounted(() => {
  // 供应商列表获取
  getSupplierList().then((rsp: any) => {
    supplierList.value = rsp.data || [];
  });
});

defineExpose({
  getForm: () => searchForm.value
});
</script>

<template>
  <header class="header flex-row w-full wrapper-form">
    <div class="header_left flex-1">
      <el-form class="form" :model="searchForm" inline>
        <div class="inline-flex flex-wrap">
          <el-form-item label="退供出库单号" prop="outboundCode">
            <el-input v-model="searchForm.outboundCode" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="采购单号" prop="purchaseOrderCode">
            <el-input
              v-model="searchForm.purchaseOrderCode"
              placeholder="请输入"
            />
          </el-form-item>
          <el-form-item label="供应商" prop="supplierCode">
            <el-select v-model="searchForm.supplierCode" placeholder="请选择" clearable>
              <el-option
                v-for="item in supplierList"
                :key="item.supplierCode"
                :label="item.supplierName"
                :value="item.supplierCode"
              />
            </el-select>
          </el-form-item>
          <div class="inline-flex">
            <el-form-item label="创建日期" label-width="92">
              <el-date-picker
                v-model="dateArea"
                clearable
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
