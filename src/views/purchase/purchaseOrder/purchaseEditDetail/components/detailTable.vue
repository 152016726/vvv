<script setup lang="ts">
import { ref, watch } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";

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

const emits = defineEmits(["setTotalData"]);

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
    emits("setTotalData", newVal);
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
  <div>
    <el-table
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight"
      @row-click="handleRowClick"
    >
      <el-table-column type="index" label="序号" min-width="100px" />
      <el-table-column
        prop="materialCode"
        label="物料编码"
        min-width="104px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialName"
        label="物料名称"
        min-width="160px"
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
        prop="materialSpecs"
        label="物料规格"
        min-width="200px"
      />
      <el-table-column
        prop="num"
        label="采购数量"
        min-width="104px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-input-number
            v-model="row.num"
            :controls="false"
            :min="0"
            :max="10000"
            placeholder=""
          />
        </template>
      </el-table-column>
      <el-table-column
        prop="unitPrice"
        label="采购单价"
        min-width="120px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="price"
        label="采购总金额"
        min-width="136px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-input-number
            v-model="row.price"
            :controls="false"
            :min="0"
            :max="1000000"
            placeholder=""
          />
        </template>
      </el-table-column>
      <el-table-column
        prop="sampleNum"
        label="赠品数量"
        min-width="120px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-input-number
            v-model="row.sampleNum"
            :controls="false"
            :min="0"
            placeholder=""
          />
        </template>
      </el-table-column>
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
