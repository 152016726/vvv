<script lang="ts" setup>
import { ref, onActivated } from "vue";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { getProduceInboundApplyAdd } from "@/api/produceInbound";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { useMessage } from "@/hooks/useMessage";

const { createNotification } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

defineOptions({
  name: "produceInboundAddDetail"
});
const originTableData = ref([]);
const tableData = ref([]);
const detailTableRef = ref(null);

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
  const itemList = detailTableRef.value.getTableData();
  if (itemList.length === 0) {
    createNotification({ message: "缺少可提交的物料" });
    return;
  }
  const opts = Object.assign(applyFormRef.value.getForm(), {
    itemList
  });
  // 新增
  getProduceInboundApplyAdd(opts).then(res => {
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
          <operation ref="operationRef" @handleSearch="handleSearch" />
          <detailTable
            ref="detailTableRef"
            :list="tableData"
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
