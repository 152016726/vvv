<script setup lang="ts">
import { ref, onMounted } from "vue";
import { PAGINATIONFOOT } from "@/utils/staticData";
import router from "@/router";

defineOptions({ name: "manageTable" });

const props = defineProps({
  tableHeight: { default: 0, type: Number },
  tableData: { type: Array, default: () => [] },
  pagination: { type: Object, default: () => {} },
  statusList: { type: Array, default: () => [] }
});
const tableRef = ref<HTMLTableElement | null>(null);
/**
 * 跳转详情
 * @param id
 */
const goToDetail = (id: any) => {
  router.push({
    name: "producePlanPage",
    query: {
      id: id
    }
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
      label="生产计划单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="mrpCode"
      label="来源需求计划单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="mrpTaskCode"
      label="需求计划任务号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="produceTaskNum"
      label="关联生产任务单数量"
      min-width="176px"
      show-overflow-tooltip
    />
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
      prop="updateTime"
      label="更新时间"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="updateName"
      label="更新人"
      min-width="104px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="status"
      label="计划状态"
      min-width="104px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <div
          :class="{
            status_box_unstart: row.status === 0,
            status_box_running: row.status === 1,
            status_box_finished: row.status === 2
          }"
        >
          {{
            props.statusList.find(item => item.dictLabelValue === row.status)
              ?.dictLabelName || "-"
          }}
        </div>
      </template>
    </el-table-column>
    <el-table-column
      prop="beginTime"
      label="计划执行开始时间"
      min-width="200px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        {{ row.beginTime || "-" }}
      </template>
    </el-table-column>
    <el-table-column
      prop="endTime"
      label="计划执行结束时间"
      min-width="200px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        {{ row.endTime || "-" }}
      </template>
    </el-table-column>
    <el-table-column fixed="right" label="操作" align="left" min-width="80px">
      <template #default="{ row }">
        <el-button type="primary" link @click="goToDetail(row.id)"
          >详情</el-button
        >
      </template>
    </el-table-column>
  </el-table>
</template>
<style scoped lang="scss">
.status_box_unstart {
  height: 24px;
  line-height: 24px;
  width: 52px;
  background-color: #f9e0c7;
  border-radius: 4px;
  color: #d35a21;
  text-align: center;
}
.status_box_running {
  height: 24px;
  line-height: 24px;
  width: 52px;
  background-color: #d2fadb;
  border-radius: 4px;
  color: #00bf29;
  text-align: center;
}
.status_box_finished {
  height: 24px;
  line-height: 24px;
  width: 52px;
  background-color: #d4e3fc;
  border-radius: 4px;
  color: #0052d9;
  text-align: center;
}
</style>
