<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import { getDictList } from "@/api/dict";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import DetailDialog from "./DetailDialog.vue";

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
  orderCode: {
    type: String,
    default: ""
  }
});

const tableData = ref([]);
const curRow = ref({});
const curItem = ref({});
const detailDialogRef = ref(null);

const statusList = ref([]);

onMounted(() => {
  getDictList({ dictCode: "ARRIVAL_STATUS" }).then(res => {
    statusList.value = res.data || [];
  });
});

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

// 打开净入库数量的弹窗
const handleInbound = (row: any, item: any) => {
  curItem.value = item;
  curRow.value = row;
  detailDialogRef.value.open();
};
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
        show-overflow-tooltip
      />
      <el-table-column
        prop="unit"
        label="单位"
        min-width="80px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="num"
        label="采购总数量(含赠品)"
        min-width="150px"
        show-overflow-tooltip
        align="right"
      />
      <el-table-column
        label="赠品数量"
        prop="sampleNum"
        min-width="104px"
        show-overflow-tooltip
        align="right"
      />
      <el-table-column
        label="采购总金额"
        prop="price"
        min-width="104px"
        show-overflow-tooltip
        align="right"
      />
      <el-table-column
        label="采购单价(元)"
        prop="unitPrice"
        min-width="104px"
        show-overflow-tooltip
        align="right"
      />
      <el-table-column label="到货状态" min-width="104px" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="columnBox flex flex-col">
            <el-text
              v-for="(item, index) in row.allocationList"
              :key="index"
              class="block singe-line"
            >
              {{
                statusList.find(
                  (val: any) => val.dictLabelValue == item.arrivalStatus
                )?.dictLabelName
              }}
            </el-text>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="目标仓库" min-width="104px" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="columnBox flex flex-col">
            <el-text
              v-for="(item, index) in row.allocationList"
              :key="index"
              class="block singe-line"
            >
              {{ item.warehouseName || "请选择" }}
            </el-text>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="目标仓库采购数量"
        min-width="160px"
        show-overflow-tooltip
        align="right"
      >
        <template #default="{ row }">
          <div class="columnBox flex flex-col">
            <el-text
              v-for="(item, index) in row.allocationList"
              :key="index"
              class="block singe-line"
            >
              {{ item.num }}
            </el-text>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="净入库数量"
        min-width="104px"
        show-overflow-tooltip
        align="right"
      >
        <template #default="{ row }">
          <div class="columnBox flex flex-col">
            <el-button
              v-for="(item, index) in row.allocationList"
              :key="index"
              link
              type="primary"
              class="block cursor-pointer singe-line"
              @click="handleInbound(row, item)"
            >
              {{ item.inboundNum }}
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <DetailDialog
      ref="detailDialogRef"
      :row="curRow"
      :item="curItem"
      :orderCode="orderCode"
    />
  </div>
</template>
<style lang="scss" scoped>
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
}
.columnBox {
  .block {
    margin-bottom: 10px;
    margin-left: 0;
    justify-content: flex-start;
    &:last-child {
      margin-bottom: 0;
    }
  }
}
</style>
