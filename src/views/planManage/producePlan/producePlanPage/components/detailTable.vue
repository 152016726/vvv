<script setup lang="ts">
import { ref, watch } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import batchProductionDialog from "../../../purchasePlan/purchasePlanPage/components/batchProductionDialog.vue";
import { useMessage } from "@/hooks/useMessage";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);
const { createNotification } = useMessage();

const TOP_LINE_HEIGHT = 40; // TABLE上面的div的固定高度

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
const emits = defineEmits(["handleSearch"]);

const tableData = ref([]);
const curRow = ref({});
const batchProductionDialogRef = ref();
const totalSelection = ref([]);
const tableRef = ref<HTMLTableElement | null>(null);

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

// 打开批量转生产
const goToBatchProduction = () => {
  if (totalSelection.value.length === 0) {
    createNotification({
      type: "warning",
      message: "未选择执行批量操作的记录"
    });
    return;
  }
  batchProductionDialogRef.value.open();
};

// 全选事件监听
const toggleAll = (selection: any) => {
  if (selection.length === 0) {
    totalSelection.value = totalSelection.value.filter(
      val =>
        tableData.value.findIndex(
          n =>
            n.materialCode + n.materialSpecsId ===
            val.materialCode + val.materialSpecsId
        ) === -1
    );
  } else {
    const res = totalSelection.value.concat(tableData.value);
    const result = [];
    res.forEach(item => {
      if (
        result.findIndex(
          t =>
            t.materialCode + t.materialSpecsId ===
            item.materialCode + item.materialSpecsId
        ) === -1
      ) {
        result.push(item);
      }
    });
    totalSelection.value = result;
  }
};

// 单选按钮是否选中
const getIsSelected = (row: any) => {
  return totalSelection.value.some(
    item =>
      item.materialCode + item.materialSpecsId ===
      row.materialCode + row.materialSpecsId
  );
};

// 单选按钮点击事件
const toggleRowSelection = (row: any) => {
  tableRef.value.toggleRowSelection(row);
  const index = totalSelection.value.findIndex(
    val =>
      val.materialCode + val.materialSpecsId ===
      row.materialCode + row.materialSpecsId
  );
  if (index === -1) {
    totalSelection.value.push(row);
  } else {
    totalSelection.value.splice(index, 1);
  }
};

// 全选按钮是否选中
const getIsSelectedAll = () => {
  return !tableData.value.some(item => {
    const isSelected = totalSelection.value.some(
      t =>
        t.materialCode + t.materialSpecsId ===
        item.materialCode + item.materialSpecsId
    );
    return !isSelected;
  });
};

// 分页请求接口后，初始化每项的选中状态
const initSelect = () => {
  const flag = getIsSelectedAll();
  if (flag) {
    tableRef.value.toggleAllSelection();
  } else {
    tableData.value.forEach(item => {
      const isSelected = totalSelection.value.some(
        t =>
          t.materialCode + t.materialSpecsId ===
          item.materialCode + item.materialSpecsId
      );
      if (isSelected) {
        tableRef.value.toggleRowSelection(item, true);
      }
    });
  }
};

defineExpose({
  initSelect
});
</script>

<template>
  <div>
    <div class="flex items-end flex-row mb-[8px] leading-[22px]">
      <span class="text-[rgba(0,0,0,0.6)] text-[14px]">已选物料行数：</span>
      <span class="text-[rgba(0,0,0,0.6)] text-[14px] mr-[40px]">1</span>
      <span class="text-[rgba(0,0,0,0.6)] text-[14px]">计划总数量：</span>
      <span class="text-[rgba(0,0,0,0.6)] text-[14px] mr-[40px]">2</span>
      <el-button @click="goToBatchProduction">批量转采购</el-button>
    </div>
    <el-table
      ref="tableRef"
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight - TOP_LINE_HEIGHT"
      @row-click="handleRowClick"
      @select-all="toggleAll"
    >
      <el-table-column type="selection" min-width="64" fixed="left">
        <template #default="{ row }">
          <div
            class="checkbox"
            :class="{ 'is-checked': getIsSelected(row) }"
            @click.prevent.stop="toggleRowSelection(row)"
          />
        </template>
      </el-table-column>
      <el-table-column type="index" label="序号" min-width="80px" />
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
        prop="unit"
        label="单位"
        min-width="80px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="originPlanNum"
        label="初始计划数量"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="convertProduceNum"
        label="采购转采购数量"
        min-width="152px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="convertPurchaseNum"
        label="采购转生产数量"
        min-width="152px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="planNum"
        label="实际计划数量"
        min-width="136px"
        show-overflow-tooltip
      />
    </el-table>
    <batchProductionDialog
      ref="batchProductionDialogRef"
      :materialList="totalSelection"
      :isPurchase="false"
      @submit="emits('handleSearch')"
    />
  </div>
</template>
<style lang="scss" scoped>
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
}
</style>
