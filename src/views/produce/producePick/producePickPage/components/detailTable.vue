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

watch(
  () => props.list,
  (newVal: any) => {
    tableData.value = newVal;
  },
  { deep: true }
);
</script>

<template>
  <div>
    <el-table
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight"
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
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        label="物料类型"
        prop="materialType"
        min-width="120px"
        show-overflow-tooltip
      >
        <template #default="scope">
          <el-text
            >{{
              materialTypeList.find(
                val => val.dictLabelValue == scope.row.materialType
              )?.dictLabelName
            }}
          </el-text>
        </template>
      </el-table-column>
      <el-table-column
        prop="materialSpecs"
        label="物料规格"
        min-width="200px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="num"
        label="本次申请数量"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="storeNum"
        label="本次申请已出库数量"
        min-width="176px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="warehouseName"
        label="实际出库仓库"
        min-width="136px"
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
