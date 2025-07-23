<script setup lang="ts">
import { ref, onMounted } from "vue";
import { PAGINATIONFOOT } from "@/utils/staticData";
import router from "@/router";
import { getDictList } from "@/api/dict";
import { useMessage } from "@/hooks/useMessage";

defineOptions({ name: "manageTable" });

defineProps({
  tableHeight: { default: 0, type: Number },
  tableData: { type: Array, default: () => [] },
  pagination: { type: Object, default: () => {} }
});
const tableRef = ref<HTMLTableElement | null>(null);
const statusList = ref([]);
const multipleSelection = ref<any[]>([]);
const { createNotification } = useMessage();

onMounted(() => {
  getDictList({ dictCode: "ARRIVAL_STATUS" }).then(res => {
    statusList.value = res.data || [];
  });
});

/**
 * 跳转发货
 * @param row
 */
const goToDelivery = (row: any) => {
  if (!!row.arrivalStatus) {
    createNotification({
      type: "error",
      message: "选中采购订单包含物料已入库/部分入库，不允许调整"
    });
    return;
  }
  router.push({
    name: "purchaseDeliveryDetail",
    query: {
      id: row.id
    }
  });
};

/**
 * 跳转详情
 * @param id
 */
const goToDetail = (id: any) => {
  router.push({
    name: "purchaseDetail",
    query: {
      id: id
    }
  });
};

/**
 * 跳转修改
 * @param row
 */
const goToChange = (row: any) => {
  if (!row.arrivalStatus && !row.warehouseName) {
    router.push({
      name: "purchaseEditDetail",
      query: {
        id: row.id
      }
    });
  } else {
    createNotification({
      type: "error",
      message: "该订单已发货，不允许修改"
    });
  }
};

const handleSelectionChange = (val: any) => {
  multipleSelection.value = val;
};

defineExpose({
  getMultipleSelection: () => multipleSelection.value
});
</script>

<template>
  <el-table
    ref="tableRef"
    :data="tableData"
    class="tableBox"
    style="width: 100%"
    :height="
      tableHeight - (pagination.total > pagination.size ? PAGINATIONFOOT : 0)
    "
    @selection-change="handleSelectionChange"
  >
    <el-table-column type="selection" min-width="64px" />
    <el-table-column type="index" label="序号" min-width="80px" />
    <el-table-column
      prop="orderCode"
      label="采购订单编号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="applyCode"
      label="采购申请单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="planCode"
      label="采购计划单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="supplierName"
      label="供应商"
      min-width="240px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="planArrivalDate"
      label="需求到货日期"
      min-width="156px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="arrivalStatus"
      label="到货状态"
      min-width="120px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <el-button
          :class="{
            'dark-btn': !row.arrivalStatus,
            'green-btn': row.arrivalStatus == 1,
            'blue-btn': row.arrivalStatus == 2
          }"
        >
          {{
            statusList.find(
              (item: any) => item.dictLabelValue == row.arrivalStatus
            )?.dictLabelName
          }}
        </el-button>
      </template>
    </el-table-column>
    <el-table-column
      prop="num"
      label="采购数量"
      min-width="120px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="price"
      label="总金额"
      min-width="128px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="warehouseName"
      label="目标仓库"
      min-width="176px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <el-text>{{ row.warehouseName || "请选择" }}</el-text>
      </template>
    </el-table-column>
    <el-table-column
      prop="createTime"
      label="创建时间"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="createName"
      label="创建人"
      min-width="120px"
      show-overflow-tooltip
    />
    <el-table-column fixed="right" label="操作" align="left" min-width="180px">
      <template #default="{ row }">
        <el-button
          type="primary"
          link
          :class="{ dark: !!row.arrivalStatus }"
          @click="goToDelivery(row)"
          >发货</el-button
        >
        <el-button type="primary" link @click="goToDetail(row.id)"
          >详情</el-button
        >
        <el-button type="primary" link @click="goToChange(row)"
          >修改</el-button
        >
      </template>
    </el-table-column>
  </el-table>
</template>
<style lang="scss" scoped>
.dark-btn {
  background-color: #f9e0c7;
  color: #d35a21;
  border: none;
  padding: 3px 8px;
  height: 24px;
  line-height: 24px;
}
.green-btn {
  background-color: #d2fadb;
  color: #00bf29;
  border: none;
  padding: 3px 8px;
  height: 24px;
  line-height: 24px;
}
.blue-btn {
  background-color: #d4e3fc;
  color: #0052d9;
  border: none;
  padding: 3px 8px;
  height: 24px;
  line-height: 24px;
}
</style>
