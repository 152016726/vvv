<script setup lang="ts">
import { ref, watch } from "vue";
import { useMessage } from "@/hooks/useMessage";
import { getMrpTaskEnable } from "@/api/mrp";
import router from "@/router";

const { createConfirm, createSuccessModal, createErrorModal } = useMessage();

const STATUS_ING = 0; // 执行中
const STATUS_SUCCESS = 2; // 执行成功
const STATUS_ERROR = 1; // 执行失败
const FLAG_WAIT = 0; // 待启用
const FLAG_OPEN = 1; // 已启用
const FLAG_CANCEL = 2; // 已取消

const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  tableHeight: {
    type: Number,
    default: 0
  },
  isCloseList: {
    type: Array,
    default: () => []
  },
  enableFlagList: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(["handle-search"]);

const tableData = ref([]);

watch(
  () => props.list,
  (newVal: any) => {
    tableData.value = newVal;
  },
  { deep: true }
);

const handleDetail = (row: any) => {
  router.push({
    name: "materialPlanRecordDetail",
    query: {
      id: row.id
    }
  });
};

const handleOpen = (row: any) => {
  createConfirm({
    title: "启用确认",
    message: `本次启用会将全部关联交付批次的物料需求转为具体的生产和采购计划，其余执行成功待启用的执行记录将同步取消，请确认物料需求计划${row.mrpCode}是否启用`,
    type: "warning",
    confirmButtonText: "确认",
    cancelButtonText: "取消"
  }).then(() => {
    getMrpTaskEnable({
      id: row.id
    })
      .then((rsp: any) => {
        createSuccessModal({
          title: "信息确认",
          message: `物料需求计划${row.mrpCode}启用成功,生成生产计划：${row.productionPlanCount}条，生成采购计划：${row.purchasePlanCount}条`,
          type: "success",
          beforeClose: (action, instance, done) => {
            done();
            emit("handle-search");
          }
        });
      })
      .catch(err => {
        createErrorModal({
          title: "信息确认",
          message: `物料需求计划${row.mrpCode}启用失败，错误提示${err.msg}`,
          type: "error"
        });
      });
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
        prop="taskCode"
        label="执行任务号"
        min-width="184px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="createName"
        label="执行人"
        min-width="104px"
        show-overflow-tooltip
      />
      <el-table-column
        label="执行开始时间"
        prop="beginTime"
        min-width="192px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="status"
        label="执行状态"
        min-width="112px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div
            :class="{
              ing: row.status === STATUS_ING,
              success: row.status === STATUS_SUCCESS,
              error: row.status === STATUS_ERROR
            }"
          >
            {{
              props.isCloseList.find(
                (val: any) => val.dictLabelValue === row.status
              )?.dictLabelName
            }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="endTime"
        label="执行结束时间"
        min-width="192px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="failReason"
        label="执行结果提示"
        min-width="200px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="enableFlag"
        label="启用状态"
        min-width="104px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div
            :class="{
              wait: row.enableFlag === FLAG_WAIT,
              open: row.enableFlag === FLAG_OPEN,
              cancel: row.enableFlag === FLAG_CANCEL
            }"
          >
            {{
              props.enableFlagList.find(
                (val: any) => val.dictLabelValue === row.enableFlag
              )?.dictLabelName
            }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="enableTime"
        label="启用状态变更时间"
        min-width="200px"
        show-overflow-tooltip
      />
      <el-table-column
        label="操作"
        fixed="right"
        min-width="128px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-button type="primary" link @click="handleDetail(row)"
            >详情</el-button
          >
          <el-button
            v-if="row.enableFlag === FLAG_WAIT && row.status === STATUS_SUCCESS"
            type="primary"
            link
            @click="handleOpen(row)"
            >启用</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<style lang="scss" scoped>
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
  .ing {
    padding: 4px 8px;
    border-radius: 4px;
    background-color: #d2fadb;
    color: #00bf29;
    width: fit-content;
    font-size: 12px;
    line-height: 16px;
  }
  .success {
    width: fit-content;
    padding: 4px 8px;
    border-radius: 4px;
    background-color: #d4e3fc;
    color: #0052d9;
    font-size: 12px;
    line-height: 16px;
  }
  .error {
    width: fit-content;
    padding: 4px 8px;
    border-radius: 4px;
    background-color: #f9d7d9;
    color: #e34d59;
    font-size: 12px;
    line-height: 16px;
  }
  .wait {
    width: fit-content;
    padding: 4px 8px;
    border-radius: 4px;
    background-color: #f9e0c7;
    color: #d35a21;
    font-size: 12px;
    line-height: 16px;
  }
  .open {
    width: fit-content;
    padding: 4px 8px;
    border-radius: 4px;
    background-color: #d2fadb;
    color: #00bf29;
    font-size: 12px;
    line-height: 16px;
  }
  .cancel {
    width: fit-content;
    padding: 4px 8px;
    border-radius: 4px;
    background-color: #f9d7d9;
    color: #e34d59;
    font-size: 12px;
    line-height: 16px;
  }
}
</style>
