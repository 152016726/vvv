<script setup lang="ts">
import { ref, watch, nextTick } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { useMessage } from "@/hooks/useMessage";
import DetailDialog from "./components/detailDialog.vue";

const { createNotification } = useMessage();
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
  },
  preWarehouseCode: {
    type: String,
    default: ""
  }
});
const curRow = ref({});
const curRowIndex = ref(null);
const detailDialogRef = ref();
const isAdd = ref(false);
const tableData = ref([]);
const tableRef = ref();
const formRef = ref();

const emits = defineEmits(["setTotalData"]);

watch(
  () => props.list,
  (newVal: any) => {
    tableData.value = newVal;
  },
  { deep: true }
);

watch(
  () => props.preWarehouseCode,
  (newVal: any, oldVal: any) => {
    if (!oldVal) return;
    curRow.value = {};
    curRowIndex.value = null;
  }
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

// 新增异动
const openAddDialog = (row: any, i: number) => {
  isAdd.value = true;
  nextTick(() => {
    curRow.value = row;
    curRowIndex.value = i;
    detailDialogRef.value.open();
  });
};

// 异动详情
const openDetailDialog = (row: any, i: number) => {
  isAdd.value = false;
  nextTick(() => {
    curRow.value = row;
    curRowIndex.value = i;
    detailDialogRef.value.open();
  });
};

// 新增异动
const addAbnormal = (data: any) => {
  tableData.value[curRowIndex.value].stockAbnormalList = data;
  detailDialogRef.value.close();
  createNotification({
    type: "success",
    message: "新增异动成功"
  });
};

defineExpose({
  getTableData: () => {
    return tableData.value;
  }
});
</script>

<template>
  <el-form ref="formRef" :model="tableData" inline>
    <el-table
      ref="tableRef"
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
        show-overflow-tooltip
      />
      <el-table-column
        prop="unit"
        label="单位"
        min-width="80px"
        show-overflow-tooltip
      />
      <el-table-column prop="pNum" label="采购数量" min-width="104px" />
      <el-table-column
        prop="historyAbnormalNum"
        label="历史异动数量"
        min-width="136px"
      />
      <el-table-column
        prop="transitNum"
        label="当前在途数量"
        min-width="136px"
      />
      <el-table-column prop="num" label="本次入库数量" min-width="136px">
        <template #default="scope">
          <el-input-number
            v-model="scope.row.num"
            :min="0"
            :controls="false"
            :max="Math.min(scope.row.transitNum, 10000)"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" min-width="200px">
        <template #default="{ row, $index }">
          <el-button
            v-if="row.num < row.transitNum"
            link
            type="primary"
            @click="openAddDialog(row, $index)"
          >
            新增异动
          </el-button>
          <el-button link type="primary" @click="openDetailDialog(row, $index)">
            历史异动详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <DetailDialog
      ref="detailDialogRef"
      :is-add="isAdd"
      :row="curRow"
      :materialTypeList="materialTypeList"
      @save="addAbnormal"
    />
  </el-form>
</template>
<style lang="scss" scoped>
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
  .el-form-item {
    margin-bottom: 0;
    margin-right: 0;
  }
}
</style>
