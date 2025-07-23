<script lang="ts" setup>
import { ref, onActivated } from "vue";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { getInboundAdd } from "@/api/inbound";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { add } from "@/utils/caculate";
import { useMessage } from "@/hooks/useMessage";

const { createNotification } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
defineOptions({
  name: "inboundAddDetail"
});
const tableData = ref([]);
const tableHeight = ref(0);
const pageWrapperRef = ref();
const detailTableRef = ref(null);
const applyFormRef = ref(null);
const rows = ref(0);
const total = ref(0);

onActivated(() => {
  pageWrapperRef.value.initData();
});

const submitApply = () => {
  const itemList = detailTableRef.value.getTableData().filter(val => {
    return val.num > 0;
  });
  if (itemList.length === 0) {
    createNotification({ message: "请添加出库物料数量不为0的物料" });
    return;
  }
  applyFormRef.value.validateForm(() => {
    // 新增
    getInboundAdd(
      Object.assign(applyFormRef.value.getForm(), {
        itemList
      })
    ).then(res => {
      multiTagsStore.handleTags("splice", route.path);
      router.back();
    });
  });
};

// 设置表格数据
const setTableData = (data: any) => {
  tableData.value = data;
  setTotalData(data);
};

// 设置表格行数和出库物料总数
const setTotalData = (data: any) => {
  rows.value = data.length;
  total.value = data.reduce((acc: number, curr: any) => add(acc, curr.num), 0);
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
          :rows="rows"
          :total="total"
          @setTableData="setTableData"
        />
      </template>
      <template #content>
        <div class="table_box">
          <operation />
          <detailTable
            ref="detailTableRef"
            :list="tableData"
            :tableHeight="tableHeight"
            @setTotalData="setTotalData"
          />
        </div>
      </template>
      <template #footer>
        <section
          class="flex flex-row justify-between pb-[16px] pt-[16px] pr-[24px] pl-[24px] bg-white rounded-t-[8px]"
        >
          <div class="flex flex-row">
            <div class="flex flex-row items-center mr-[80px]">
              <span>入库物料记录行数：</span>
              <p class="text-[20px] font-bold">{{ rows }}</p>
            </div>
            <div class="flex flex-row items-center">
              <span>入库物料总数：</span>
              <p class="text-[20px] font-bold">{{ total }}</p>
            </div>
          </div>
          <el-button type="primary" @click="submitApply"
            ><span class="text-[16px]">提交</span></el-button
          >
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
<style lang="scss" scoped></style>
