<script setup lang="ts">
import { ref, watch, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { useMessage } from "@/hooks/useMessage";
import materialDialog from "./materialDialog.vue";

const { createNotification } = useMessage();
const systemStore = useSystemStoreWithOut();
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

const emits = defineEmits(["setTableData"]);

const tableData = ref([]);
const curRow = ref({});
const curRowIndex = ref(null);
const tableRef = ref(null);
const materialDialogRef = ref();
const { materialTypeList } = storeToRefs(systemStore);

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

/**
 * 选择物料
 */
const chooseMaterial = (row: any, i: number) => {
  curRow.value = row;
  curRowIndex.value = i;
  nextTick(() => {
    materialDialogRef.value.open();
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
      :height="tableHeight"
      @row-click="handleRowClick"
    >
      <el-table-column type="index" label="序号" min-width="100px" />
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
        prop="planNum"
        label="计划生产数量"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="producedNum"
        label="已创建生产数量"
        min-width="152px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="unProducedNum"
        label="未创建生产数量"
        min-width="152px"
        show-overflow-tooltip
      />
      <el-table-column prop="num" label="本次生产数量" min-width="136px">
        <template #default="{ row }">
          <el-input-number
            v-model="row.num"
            placeholder="请输入"
            :controls="false"
            :min="0"
            :max="row.unProducedNum"
          />
        </template>
      </el-table-column>
      <el-table-column
        fixed="right"
        label="操作"
        align="left"
        min-width="104px"
      >
        <template #default="{ row, $index }">
          <el-button type="primary" link @click="chooseMaterial(row, $index)"
            >物料库存
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <materialDialog ref="materialDialogRef" :row="curRow" />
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
