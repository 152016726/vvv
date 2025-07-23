<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { getStocktakingOrderRangePageList } from "@/api/stocktakingPlan";
import { getDictList } from "@/api/dict";

const props = defineProps({
  planCode: {
    type: [String, Number],
    default: ""
  }
});

const dialogVisible = ref(false);
const tableData = ref([]);
const warehouseTypeList = ref([]); // 仓库类型
const statusList = ref([]); // 盘点状态

// 分页器功能
const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
});

const handleCancel = () => {
  dialogVisible.value = false;
};

// 初始化数据
const initData = () => {
  getStocktakingOrderRangePageList(
    Object.assign({
      size: pagination.size, // 每页条数
      current: pagination.current, // 当前页
      planCode: props.planCode // 任务编码
    })
  ).then(res => {
    pagination.current = res.data?.current;
    pagination.total = res.data?.total;
    tableData.value = res.data?.records || [];
  });
};

/**
 * 分页器改变事件
 * @param value 当前页
 * @param pageSize 每页大小
 */
const handleCurrentChange = (value?: number, pageSize?: number) => {
  pagination.current = value || 1;
  pagination.size = pageSize || 20;
  initData();
};

// 获取仓库类型
const getWarehouseType = () => {
  getDictList({
    dictCode: "WAREHOUSE_TYPE"
  }).then(rsp => {
    warehouseTypeList.value = rsp.data || [];
  });
};

// 获取盘点状态
const getStatus = () => {
  getDictList({
    dictCode: "STOCKTAKING_STATUS"
  }).then(rsp => {
    statusList.value = rsp.data || [];
  });
};

onMounted(() => {
  getWarehouseType();
  getStatus();
});

defineExpose({
  open: () => {
    dialogVisible.value = true;
    initData();
  },
  close: () => {
    dialogVisible.value = false;
  }
});
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="盘库范围查询"
    width="1312px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <div class="materialDialog pt-[24px] pl-[16px] pr-[16px]">
      <el-table
        :data="tableData"
        class="tableBox"
        height="462px"
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="80px" />
        <el-table-column
          prop="warehouseCode"
          label="仓库编号"
          width="104px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="warehouseName"
          label="仓库名称"
          width="152px"
          show-overflow-tooltip
        />
        <el-table-column prop="warehouseType" label="仓库类型" width="120px">
          <template #default="scope">
            <el-text>{{
              warehouseTypeList.find(
                val => val.dictLabelValue == scope.row.warehouseType
              )?.dictLabelName
            }}</el-text>
          </template>
        </el-table-column>
        <el-table-column
          prop="leaderUserName"
          label="仓管员"
          width="104px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="stocktakingCode"
          label="创建盘点单"
          width="184px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="status"
          label="盘点状态"
          width="104px"
          show-overflow-tooltip
        >
          <template #default="scope">
            <el-text>{{
              statusList.find(val => val.dictLabelValue == scope.row.status)
                ?.dictLabelName
            }}</el-text>
          </template>
        </el-table-column>
        <el-table-column
          prop="createTime"
          label="进入盘点作业时间"
          width="200px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="finishTime"
          label="完成盘点作业时间"
          width="200px"
          show-overflow-tooltip
        />
      </el-table>
      <div v-if="pagination.total > pagination.size" class="pagination">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          class="el-pagination"
          background
          hide-on-single-page
          layout="prev, pager, next"
          :total="pagination.total"
          @change="handleCurrentChange"
        />
      </div>
    </div>
    <template #footer>
      <div class="flex flex-row justify-end pt-[24px] pr-[16px] pl-[16px]">
        <el-button type="primary" @click="handleCancel">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
.materialDialog {
  :deep(.el-form-item__label) {
    color: rgba(0, 0, 0, 0.6);
    font-size: 14px;
    font-weight: 500;
  }
  :deep(.el-form-item__content) {
    color: rgba(0, 0, 0, 0.9);
  }
}
</style>
