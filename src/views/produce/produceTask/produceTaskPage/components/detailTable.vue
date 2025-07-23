<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { getDictList } from "@/api/dict";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);

const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  tableHeight: {
    type: Number,
    default: 0
  }
});

const tableData = ref([]);
const curRow = ref({});
const stockTypeList = ref([]);

watch(
  () => props.list,
  (newVal: any) => {
    tableData.value = newVal;
  },
  { deep: true }
);

const handleRowClick = (row: any) => {
  curRow.value = row;
};

onMounted(() => {
  getDictList({ dictCode: "STOCK_TYPE" }).then(res => {
    stockTypeList.value = res.data || [];
  });
});
</script>

<template>
  <div>
    <el-table
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight"
      @row-click="handleRowClick"
    >
      <el-table-column type="index" label="序号" min-width="80px" />
      <el-table-column
        prop="deliverCode"
        label="交付订单号"
        min-width="184px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="customerName"
        label="客户名称"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialCode"
        label="物料编码"
        min-width="112px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialName"
        label="物料名称"
        min-width="104px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialSpecs"
        label="物料规格"
        min-width="184px"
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
        prop="bomVersion"
        label="BOM版本"
        min-width="112px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="itemNum"
        label="生产数量"
        min-width="104px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="finishNum"
        label="报工数量"
        min-width="104px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="storeNum"
        label="入库数量"
        min-width="104px"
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
