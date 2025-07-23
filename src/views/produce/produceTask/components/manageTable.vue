<script setup lang="ts">
import { ref, onMounted, nextTick } from "vue";
import { PAGINATIONFOOT } from "@/utils/staticData";
import router from "@/router";
import { getDictList } from "@/api/dict";
import { useMessage } from "@/hooks/useMessage";
import { planStatusList, reportStatusList } from "@/utils/staticData";
import reportDialog from "./components/reportDialog.vue";

defineOptions({ name: "manageTable" });

defineProps({
  tableHeight: { default: 0, type: Number },
  tableData: { type: Array, default: () => [] },
  pagination: { type: Object, default: () => {} }
});
const tableRef = ref<HTMLTableElement | null>(null);
const statusList = ref([]);
const reportDialogRef = ref<InstanceType<typeof reportDialog> | null>(null);
const { createNotification } = useMessage();
const curRow = ref<any>(null);

onMounted(() => {
  getDictList({ dictCode: "ARRIVAL_STATUS" }).then(res => {
    statusList.value = res.data || [];
  });
});

/**
 * 跳转详情
 * @param id
 */
const goToDetail = (taskCode: any) => {
  router.push({
    name: "produceTaskPage",
    query: {
      taskCode: taskCode
    }
  });
};

/**
 * 跳转修改
 * @param row
 */
const openReportDialog = (row: any) => {
  curRow.value = row;
  nextTick(() => {
    reportDialogRef.value?.open();
  });
};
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
      prop="taskCode"
      label="生产任务单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="planCode"
      label="生产计划单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="status"
      label="任务状态"
      min-width="104px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <el-button
          :class="{
            'dark-btn': row.status === 1,
            'blue-btn': row.status == 2,
            'green-btn': row.status == 3
          }"
        >
          {{
            planStatusList.find(
              (item: any) => item.dictLabelValue == row.status
            )?.dictLabelName
          }}
        </el-button>
      </template>
    </el-table-column>
    <el-table-column
      prop="customerNameList"
      label="客户名称"
      min-width="240px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        {{ row.customerNameList.join(",") }}
      </template>
    </el-table-column>
    <el-table-column
      prop="reportStatus"
      label="报工状态"
      min-width="104px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <el-text>
          {{
            reportStatusList.find(
              (item: any) => item.dictLabelValue == row.status
            )?.dictLabelName
          }}
        </el-text>
      </template>
    </el-table-column>
    <el-table-column
      prop="itemNum"
      label="生产数量"
      min-width="104px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="finishNum"
      label="报工数量"
      min-width="104px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="storeNum"
      label="入库数量"
      min-width="104px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="createBy"
      label="创建人"
      min-width="120px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="createTime"
      label="创建时间"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column fixed="right" label="操作" align="left" min-width="180px">
      <template #default="{ row }">
        <el-button type="primary" link @click="goToDetail(row.taskCode)"
          >详情</el-button
        >
        <el-button type="primary" link @click="openReportDialog(row)"
          >报工</el-button
        >
      </template>
    </el-table-column>
  </el-table>
  <reportDialog ref="reportDialogRef" :data="curRow" />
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
