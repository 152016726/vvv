<script setup lang="ts">
import { ref } from "vue";
import { PAGINATIONFOOT } from "@/utils/staticData";
import router from "@/router";
import { useMessage } from "@/hooks/useMessage";
import { getMrpClose } from "@/api/mrp";

defineOptions({ name: "manageTable" });

defineProps({
  tableHeight: { default: 0, type: Number },
  tableData: { type: Array, default: () => [] },
  pagination: { type: Object, default: () => {} }
});
const emits = defineEmits(["handleSearch"]);
const { createConfirm, createNotification, createErrorModal } = useMessage();
const tableRef = ref<HTMLTableElement | null>(null);
/**
 * 跳转详情
 * @param id
 */
const goToDetail = (mrpCode: any) => {
  router.push({
    name: "materialPlanRecordPage",
    query: {
      mrpCode: mrpCode
    }
  });
};
/**
 * 跳转重新执行
 * @param id
 */
const goToRestart = (id: any) => {
  router.push({
    name: "materialPlanRestartDetail",
    query: {
      id: id
    }
  });
};

const closePlan = (row: any) => {
  createConfirm({
    title: "物料需求计划关闭确认",
    message: `关闭物料需求计划则后续无法再次执行该计划，请确认物料需求计划${row.mrpCode}是否关闭？`,
    type: "warning"
  })
    .then(() => {
      getMrpClose({ id: row.id }).then((rsp: any) => {
        createNotification({
          title: "温馨提示",
          message: rsp.msg,
          type: "success"
        });
        emits("handleSearch");
      });
    })
    .catch(() => {
      createErrorModal({
        title: "物料需求计划关闭确认",
        message: `物料需求计划${row.mrpCode}不符合关闭条件，请检查MRP执行记录并确认已启用的执行记录的完成进展！`,
        type: "error"
      });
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
      prop="mrpCode"
      label="物料需求计划单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="createName"
      label="创建人"
      min-width="104px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="createTime"
      label="创建时间"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="executeTimes"
      label="累计执行次数"
      min-width="136px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="enableTimes"
      label="累计启用次数"
      min-width="136px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="isClose"
      label="是否关闭执行"
      min-width="136px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <div class="flex flex-row items-center">
          <span
            class="block w-[8px] h-[8px] rounded-full mr-[8px] translate-y-[-1px]"
            :class="{
              'bg-[#e34d59]': row.isClose === 0,
              'bg-[#00bf29]': row.isClose === 1
            }"
          />
          <span>{{ row.isClose === 0 ? "否" : "是" }}</span>
        </div>
      </template>
    </el-table-column>
    <el-table-column
      prop="closeTime"
      label="计划关闭时间"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column fixed="right" label="操作" align="left" min-width="232px">
      <template #default="{ row }">
        <el-button type="primary" link @click="goToDetail(row.mrpCode)"
          >执行记录</el-button
        >
        <el-button type="primary" link @click="goToRestart(row.id)"
          >重新执行</el-button
        >
        <el-button type="danger" link @click="closePlan(row)">关闭</el-button>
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
