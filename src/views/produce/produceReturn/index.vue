<script setup lang="ts">
import { ref, onMounted, reactive } from "vue";
import { useMessage } from "@/hooks/useMessage";
import applyForm from "./components/applyForm.vue";
import manageTable from "./components/manageTable.vue";
import PageWrapper from "@/components/Wrapper";
import operation from "./components/operation.vue";

import {
  setPurchaseOrderPageList,
  setPurchaseOrderBatchDeliver
} from "@/api/purchase";
import { getProduceRefundPageList } from "@/api/produceReturn";

const { createNotification } = useMessage();

defineOptions({
  name: "produceReturn"
});

const tableHeight = ref(0);
const pageWrapperRef = ref(null);
// 分页器功能
const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
});
const tableData = ref([]);
const applyFormRef = ref(null);
const tableRef = ref(null);
const operationRef = ref(null);
// 状态
const status = ref("");

onMounted(() => {
  initData();
  pageWrapperRef.value.initData();
});

const initData = () => {
  getProduceRefundPageList(
    Object.assign(
      {
        size: pagination.size,
        current: pagination.current,
        inboundStatus: status.value
      },
      { ...applyFormRef.value.getForm() }
    )
  ).then(res => {
    pagination.current = res.data.current;
    pagination.total = res.data.total;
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

/**
 * 切换状态
 * @param opt 状态值
 */
const setStatus = (opt: any) => {
  initData();
};

/**
 * 批量发货
 * @param opt 仓库编码对象
 */
const setDelivery = (opt = {}) => {
  const selectedRows = tableRef.value.getMultipleSelection();
  if (selectedRows.length === 0) {
    createNotification({
      type: "error",
      message: "请选择要发货的采购订单"
    });
    return;
  }
  if (selectedRows.some(val => val.arrivalStatus)) {
    createNotification({
      type: "error",
      message: "选中采购订单包含物料已入库/部分入库，不允许批量调整"
    });
    return;
  }
  setPurchaseOrderBatchDeliver({
    orderCodes: selectedRows.map(val => val.orderCode),
    ...opt
  }).then(rsp => {
    createNotification({
      type: "success",
      message: rsp.msg
    });
  });
};
</script>

<template>
  <div class="main_box">
    <PageWrapper ref="pageWrapperRef" v-model:height="tableHeight">
      <template #header>
        <applyForm ref="applyFormRef" @handle-search="initData" />
      </template>
      <template #content>
        <div class="main">
          <operation
            ref="operationRef"
            v-model:status="status"
            @setStatus="setStatus"
          />
          <manageTable
            ref="tableRef"
            :tableHeight="tableHeight"
            :table-data="tableData"
            :pagination="pagination"
          />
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
      </template>
    </PageWrapper>
  </div>
</template>

<style lang="scss" scoped>
.form {
  .form_col {
    display: flex;
    flex-direction: column;
  }
}

.titleText {
  font-size: 16px;
  font-weight: 700;
  color: #282828;
}
</style>
