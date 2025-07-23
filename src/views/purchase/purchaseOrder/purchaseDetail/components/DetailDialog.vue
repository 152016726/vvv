<script lang="ts" setup>
import { ref, watch, onMounted } from "vue";
import { getPurchaseOrderBoundDetail } from "@/api/purchase";
import { getDictList } from "@/api/dict";

const visible = ref(false);
const tableData = ref([]);
const boundTypeList = ref([]);

const props = defineProps({
  row: {
    type: Object,
    default: () => ({})
  },
  item: {
    type: Object,
    default: () => ({})
  },
  orderCode: {
    type: String,
    default: ""
  }
});

watch(visible, val => {
  if (val) {
    initData();
  }
});

const initData = () => {
  getPurchaseOrderBoundDetail({
    warehouseCode: props.item.warehouseCode,
    relateOrderCode: props.orderCode,
    materialCode: props.row.materialCode,
    materialSpecsId: props.row.materialSpecsId
  }).then(res => {
    tableData.value = res.data?.itemList || [];
  });
};

const getBoundTypeList = () => {
  getDictList({ dictCode: "BOUND_TYPE" }).then(res => {
    boundTypeList.value = res.data || [];
  });
};

const open = () => {
  visible.value = true;
};
const close = () => {
  visible.value = false;
};

onMounted(() => {
  getBoundTypeList();
});
defineExpose({
  open,
  close
});
</script>
<template>
  <el-dialog
    v-model="visible"
    title="净入库明细"
    width="776px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-table :data="tableData" height="336px" style="width: 100%">
      <el-table-column
        prop="boundType"
        label="出/入库类型"
        width="144px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          {{
            boundTypeList.find(item => item.dictLabelValue == row.boundType)
              ?.dictLabelName
          }}
        </template>
      </el-table-column>
      <el-table-column
        prop="relateOrderCode"
        label="关联单据号"
        width="184px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="num"
        label="数量"
        width="80px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="remainNum"
        label="剩余数量"
        width="104px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="createTime"
        label="出/入库时间"
        width="200px"
        show-overflow-tooltip
      />
    </el-table>
  </el-dialog>
</template>
<style lang="scss" scoped></style>
