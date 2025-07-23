<script lang="ts" setup>
import { ref, onActivated } from "vue";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { getProduceOutboundApplyOrderAdd } from "@/api/produceOutboundApplyOrder";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { useMessage } from "@/hooks/useMessage";

const { createNotification } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

defineOptions({
  name: "produceSaleAddDetail"
});
const originTableData = ref([]);
const tableData = ref([]);
const detailTableRef = ref(null);
const deliverCode = ref("");
const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const operationRef = ref(null);

onActivated(() => {
  pageWrapperRef.value.initData();
});

/**
 * 提交数据
 */
const submitData = () => {
  const itemList = detailTableRef.value.getTableColumnList();
  if (itemList.length === 0) {
    createNotification({ message: "请先选择物料" });
    return;
  }
  const opts = Object.assign(applyFormRef.value.getForm(), {
    itemList
  });
  // 新增
  getProduceOutboundApplyOrderAdd(opts).then(res => {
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
        <applyForm
          ref="applyFormRef"
          v-model:deliverCode="deliverCode"
          @setTableData="requestTableData"
        />
      </template>
      <template #content>
        <div class="table_box">
          <operation ref="operationRef" />
          <detailTable
            ref="detailTableRef"
            :list="tableData"
            :originTableData="originTableData"
            :deliverCode="deliverCode"
            :tableHeight="tableHeight"
            @setTableData="setTableData"
          />
        </div>
      </template>
      <template #footer>
        <section
          class="flex flex-row justify-between pb-[16px] pt-[16px] pr-[24px] pl-[24px] bg-white rounded-t-[8px]"
        >
          <div class="flex flex-row" />
          <el-button type="primary" @click="submitData"
            ><span class="text-[16px]">提交</span></el-button
          >
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
<style lang="scss" scoped></style>
