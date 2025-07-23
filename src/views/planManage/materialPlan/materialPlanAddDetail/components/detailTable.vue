<script setup lang="ts">
import { ref, watch } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { getMrpDeliverBatchDetail } from "@/api/mrp";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);

const props = defineProps({
  tableHeight: {
    type: Number,
    default: 0
  },
  batchCode: {
    type: String,
    default: ""
  }
});
const curRow = ref({});
const emits = defineEmits(["setTotalData"]);
const tableData = ref([]);

watch(
  () => props.batchCode,
  (batchCode: string) => {
    if (batchCode) {
      getMrpDeliverBatchDetail({ batchCode }).then((res: any) => {
        tableData.value = res.data || [];
      });
    } else {
      tableData.value = [];
    }
  },
  { deep: true }
);

watch(
  tableData,
  (newVal: any) => {
    emits("setTotalData", newVal);
  },
  { deep: true }
);

const handleRowClick = (row: any) => {
  curRow.value = row;
};

defineExpose({
  getTableData: () => {
    return tableData.value;
  }
});
</script>

<template>
  <div>
    <div class="flex flex-row justify-between pb-[16px] pt-[24px]">
      <p class="text-[16px] font-bold">批次详情确认</p>
    </div>
    <el-table
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight - 64"
      @row-click="handleRowClick"
    >
      <el-table-column type="index" label="序号" min-width="80px" />
      <el-table-column
        prop="batchCode"
        label="交付批次号"
        min-width="160px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="deliverCode"
        label="交付订单号"
        min-width="160px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="customerCode"
        label="客户编号"
        min-width="112px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="customerName"
        label="客户姓名"
        min-width="104px"
        show-overflow-tooltip
      />
      <el-table-column
        label="物料类型"
        prop="materialType"
        min-width="104px"
        show-overflow-tooltip
      >
        <template #default="scope">
          <el-text>{{
            materialTypeList.find(
              val => val.dictLabelValue == scope.row.materialType
            )?.dictLabelName
          }}</el-text>
        </template>
      </el-table-column>
      <el-table-column
        prop="materialCode"
        label="物料编码"
        min-width="112px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialName"
        label="物料名称"
        min-width="112px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialSpecs"
        label="物料规格"
        min-width="168px"
        show-overflow-tooltip
      />
    </el-table>
  </div>
</template>
<style lang="scss" scoped>
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
}
</style>
