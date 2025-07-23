<script setup lang="ts">
import { ref, nextTick } from "vue";
import { PAGINATIONFOOT } from "@/utils/staticData";
import detailDialog from "./components/detailDialog.vue";
import { useMessage } from "@/hooks/useMessage";
import inventoryDialog from "./components/inventoryDialog.vue";
import { setStocktakingOrderDelete } from "@/api/stocktakingPlan";

const { createConfirm, createNotification } = useMessage();
defineOptions({ name: "manageTable" });

const props = defineProps({
  tableHeight: { default: 0, type: Number },
  tableData: { type: Array, default: () => [] },
  pagination: { type: Object, default: () => {} },
  statusList: { type: Array, default: () => [] },
  planTypeList: { type: Array, default: () => [] }
});
const emits = defineEmits(["handleSearch"]);
const tableRef = ref<HTMLTableElement | null>(null);
const detailDialogVisible = ref(false);
const rowId = ref("");
const planCode = ref("");
const inventoryDialogRef = ref<InstanceType<typeof inventoryDialog> | null>(
  null
);

/**
 * 跳转详情
 * @param id
 */
const goToDetail = (id: any) => {
  rowId.value = id;
  nextTick(() => {
    detailDialogVisible.value = true;
  });
};

/**
 * 跳转修改
 * @param id
 */
const goToEdit = (id: any) => {
  rowId.value = id;
  nextTick(() => {
    detailDialogVisible.value = true;
  });
};

/**
 * 删除盘点计划
 * @param id
 */
const deletePlan = (id: any) => {
  createConfirm({
    title: "提示",
    message: "确定删除该盘点计划吗？"
  }).then(() => {
    setStocktakingOrderDelete({ id }).then(rsp => {
      if (rsp.code === 200) {
        createNotification({
          message: rsp.msg,
          type: "success"
        });
        emits("handleSearch");
      }
    });
  });
};

/**
 * 打开盘库范围查询弹窗
 * @param id
 */
const openRange = (code: any) => {
  planCode.value = code;
  nextTick(() => {
    inventoryDialogRef.value?.open();
  });
};

defineExpose({});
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
  >
    <el-table-column type="index" label="序号" min-width="80px" />
    <el-table-column
      prop="planCode"
      label="盘点计划单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="planType"
      label="盘点计划类型"
      min-width="184px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        {{
          props.planTypeList.find(item => item.dictLabelValue === row.planType)
            ?.dictLabelName
        }}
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
      min-width="104px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="warehouseNum"
      label="计划盘库数量"
      min-width="136px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <el-button type="primary" link @click="openRange(row.planCode)">{{
          row.warehouseNum
        }}</el-button>
      </template>
    </el-table-column>
    <el-table-column
      prop="status"
      label="计划状态"
      min-width="104px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        {{
          props.statusList.find(item => item.dictLabelValue === row.status)
            ?.dictLabelName
        }}
      </template>
    </el-table-column>
    <el-table-column
      prop="planExecuteBeginTime"
      label="计划执行开始时间"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="planExecuteEndTime"
      label="计划执行结束时间"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="memo"
      label="备注"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column fixed="right" label="操作" align="left" min-width="180px">
      <template #default="{ row }">
        <el-button type="primary" link @click="goToDetail(row.id)"
          >详情</el-button
        >
        <el-button type="primary" link @click="goToEdit(row.id)"
          >修改</el-button
        >
        <!-- 待执行状态才显示删除入口，删除需要弹窗二次确认 -->
        <el-button
          v-if="!row.status"
          type="danger"
          link
          @click="deletePlan(row.id)"
          >删除</el-button
        >
      </template>
    </el-table-column>
  </el-table>
  <detailDialog
    :id="rowId"
    v-model:visible="detailDialogVisible"
    :planTypeList="props.planTypeList"
  />
  <inventoryDialog ref="inventoryDialogRef" :planCode="planCode" />
</template>
