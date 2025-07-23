<script setup lang="ts">
import { ref, watch } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { add } from "@/utils/caculate";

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
const formRef = ref(null);

const emit = defineEmits(["setTableData"]);

watch(
  () => props.list,
  (newVal: any) => {
    tableData.value = newVal;
  },
  { deep: true }
);

watch(
  tableData,
  (newVal: any) => {
    emit("setTableData", newVal);
  },
  { deep: true }
);

const handleRowClick = (row: any) => {
  curRow.value = row;
};

defineExpose({
  getTableData: () => tableData.value
});
</script>

<template>
  <el-form ref="formRef" :model="tableData" inline>
    <el-table
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight"
      @row-click="handleRowClick"
    >
      <el-table-column type="index" label="序号" min-width="80px" />
      <el-table-column
        prop="materialCode"
        label="物料编码"
        min-width="128px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialName"
        label="物料名称"
        min-width="120px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialType"
        label="物料类型"
        min-width="104px"
        show-overflow-tooltip
      >
        <template #default="scope">
          {{
            materialTypeList.find(
              item => item.dictLabelValue === scope.row.materialType
            )?.dictLabelName
          }}
        </template>
      </el-table-column>
      <el-table-column
        prop="materialSpecs"
        label="物料规格"
        min-width="200px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="unit"
        label="单位"
        min-width="80px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="outboundNum"
        label="调拨出库数量"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="outboundTime"
        label="调拨出库时间"
        min-width="200px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="inboundNum"
        label="历史累计调拨入库数量"
        min-width="160px"
      />
      <el-table-column prop="num" label="本次调拨入库数" min-width="152px">
        <template #default="scope">
          <el-input
            v-model="scope.row.num"
            type="number"
            placeholder="请输入内容"
          />
        </template>
      </el-table-column>
      <el-table-column
        prop="diffNum"
        label="历史累计调拨差额"
        min-width="160px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="allocationLostNum"
        label="本次调拨丢失数"
        min-width="152px"
      >
        <template #default="{ row, $index }">
          <el-form-item
            :prop="`[${$index}].allocationLostNum`"
            :required="
              add(add(row.inboundNum, row.num), row.diffNum) < row.outboundNum
            "
          >
            <el-input
              v-model="row.allocationLostNum"
              type="number"
              placeholder="请输入内容"
            />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column
        prop="allocationDamageNum"
        label="本次调拨损坏数"
        min-width="152px"
      >
        <template #default="{ row, $index }">
          <el-form-item
            :prop="`[${$index}].allocationDamageNum`"
            :required="
              add(add(row.inboundNum, row.num), row.diffNum) < row.outboundNum
            "
          >
            <el-input
              v-model="row.allocationDamageNum"
              type="number"
              placeholder="请输入内容"
            />
          </el-form-item>
        </template>
      </el-table-column>
    </el-table>
  </el-form>
</template>
<style lang="scss" scoped>
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
  ::v-deep(.el-form-item__label) {
    &::before {
      display: none;
    }
  }
}
</style>
