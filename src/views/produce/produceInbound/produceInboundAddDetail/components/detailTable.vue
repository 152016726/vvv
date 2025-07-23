<script setup lang="ts">
import { ref, watch } from "vue";
import { sub } from "@/utils/caculate";
import { storeToRefs } from "pinia";
import { useSystemStoreWithOut } from "@/store/modules/system";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);
const ADD_LINE_HEIGHT = 40; // 添加行高度
const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  tableHeight: {
    type: Number,
    default: 0
  },
});

const emits = defineEmits(["setTableData"]);

const tableData = ref([]);
const curRow = ref({});
const tableRef = ref(null);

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
    emits("setTableData", newVal);
  },
  { deep: true }
);

const handleRowClick = (row: any) => {
  curRow.value = row;
};

// 一键填充
const fillData = () => {
  tableData.value.forEach(item => {
    item.num = sub(item.finishNum, item.storeNum);
  });
};

defineExpose({
  getTableData: () => {
    return tableData.value;
  }
});
</script>

<template>
  <div>
    <el-table
      ref="tableRef"
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight - ADD_LINE_HEIGHT"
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
        prop="materialSpecs"
        label="物料规格"
        min-width="160px"
        show-overflow-tooltip
      >
        <template #default="scope">
          <el-text>{{
            scope.row.materialSpecsName || scope.row.materialSpecs
          }}</el-text>
        </template>
      </el-table-column>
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
        prop="unit"
        label="单位"
        min-width="80px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="customerName"
        label="客户名称"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="itemNum"
        label="计划生产数量"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="finishNum"
        label="已报工数量"
        min-width="120px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="storeNum"
        label="已入库数量"
        min-width="120px"
        show-overflow-tooltip
      />
      <el-table-column prop="num" min-width="136px">
        <template #header>
          <span>本次入库数量</span><br/>
          (<el-button type="primary" link @click="fillData">一键填充</el-button>)
        </template>
        <template #default="{ row }">
          <el-input-number
            v-model="row.num"
            placeholder="请输入"
            :controls="false"
            :max="sub(row.finishNum, row.storeNum)"
            :min="0"
          />
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<style scoped lang="scss">
.addRow {
  overflow: hidden;
  user-select: none;
  &:hover {
    background-color: $main-color;
    color: #fff;
    border-color: $main-color;
  }
}
</style>
