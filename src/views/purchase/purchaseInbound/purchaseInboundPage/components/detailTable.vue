<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { getDictList } from "@/api/dict";
import DetailDialog from "../../purchaseInboundAddDetail/components/components/detailDialog.vue";
const IN_ROAD_TYPE = 2; // 在途丢失的类型值为2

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
const stockAbnormalTypeList = ref([]);
const detailDialogRef = ref(null);

const getStockAbnormalTypeList = () => {
  getDictList({ dictCode: "STOCK_ABNORMAL_TYPE" }).then((res: any) => {
    stockAbnormalTypeList.value = res.data || [];
  });
};

onMounted(() => {
  getStockAbnormalTypeList();
});

watch(
  () => props.list,
  (newVal: any) => {
    tableData.value = newVal;
  },
  { deep: true }
);

const handleDetail = (row: any) => {
  curRow.value = Object.assign({}, row, {
    stockAbnormalList: [
      {
        abnormalNum: row.abnormalNum,
        // 后端数据使然，新建采购入库单时传递的是数组，返回的却是对象还要前端自己拼，
        // 此处的stockAbnormalType是固定的，所以需要手动赋值永远都是2在途丢失
        stockAbnormalType: IN_ROAD_TYPE
      }
    ]
  });
  nextTick(() => {
    detailDialogRef.value.open();
  });
};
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
      <el-table-column
        prop="abnormalNum"
        label="采购数量"
        min-width="104px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="num"
        label="本次入库数量"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        label="操作"
        fixed="right"
        min-width="160px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-button type="primary" link @click="handleDetail(row)"
            >异动详情</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <DetailDialog
      ref="detailDialogRef"
      :row="curRow"
      :materialTypeList="materialTypeList"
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
