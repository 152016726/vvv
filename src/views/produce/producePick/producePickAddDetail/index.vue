<script lang="ts" setup>
import { onActivated, ref } from "vue";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";

import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { add } from "@/utils/caculate";
import { useMessage } from "@/hooks/useMessage";
import { produceApplyAdd } from "@/api/produceApply";
import router from "@/router";

const { createNotification } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

defineOptions({
  name: "producePickAddDetail"
});
const tableData = ref([]);
const detailTableRef = ref(null);

const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const originTableData = ref([]);

onActivated(() => {
  pageWrapperRef.value.initData();
});

// 提交
const submitApply = () => {
  const itemList = detailTableRef.value.getTableData();
  if (itemList.length === 0) {
    createNotification({ message: "缺少发货物料", type: "error" });
    return;
  }
  detailTableRef.value
    .validateForm()
    .then(() => {
      submitData();
    })
    .catch(() => {
      createNotification({ message: "本次申请数量不能为空", type: "error" });
    });
};

/**
 * 提交数据
 */
const submitData = () => {
  const itemList = detailTableRef.value.getTableData();
  const opts = Object.assign(applyFormRef.value.getForm(), {
    itemList
  });
  produceApplyAdd(opts).then(res => {
    createNotification({ message: res.msg, type: "success" });
    multiTagsStore.handleTags("splice", route.path);
    router.back();
  });
};

const requestTableData = (data: any) => {
  tableData.value = data;
  originTableData.value = data;
};

// 设置表格数据
const setTableData = (data: any) => {
  tableData.value = data;
};

// operation组件查询
const handleSearch = (form: any) => {
  const result = originTableData.value.filter(item => {
    return Object.keys(form).every(key => {
      const str = form[key].trim();
      return str ? item[key]?.includes(str) : true;
    });
  });
  tableData.value = result;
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
};
</script>
<template>
  <div class="main_box">
    <PageWrapper
      ref="pageWrapperRef"
      v-model:height="tableHeight"
      :isShowBottom="false"
      :isShowLine="false"
    >
      <template #header>
        <applyForm ref="applyFormRef" @setTableData="requestTableData" />
      </template>
      <template #content>
        <div class="table_box">
          <operation @setDelivery="setDelivery" />
          <detailTable
            ref="detailTableRef"
            :list="tableData"
            :tableHeight="tableHeight"
            @setTableData="setTableData"
            @handleSearch="handleSearch"
          />
        </div>
      </template>
      <template #footer>
        <section
          class="flex flex-row justify-between pb-[16px] pt-[16px] pr-[24px] pl-[24px] bg-white rounded-t-[8px]"
        >
          <div class="flex flex-row" />
          <el-button type="primary" @click="submitApply"
            ><span class="text-[16px]">提交申请</span></el-button
          >
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
<style lang="scss" scoped></style>
