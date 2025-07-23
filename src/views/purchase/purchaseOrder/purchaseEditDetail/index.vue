<script setup lang="ts">
import { ref, onActivated } from "vue";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import router from "@/router";
import { setPurchaseOrderDetail, setPurchaseOrderUpdate } from "@/api/purchase";
import { add } from "@/utils/caculate";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
defineOptions({ name: "purchaseEditDetail" });
const tableData = ref([]);
const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const rows = ref(0);
const total = ref(0);
const tableRef = ref(null);
onActivated(() => {
  const { id } = router.currentRoute.value.query;
  if (id) {
    initData(id);
  }
  pageWrapperRef.value.initData();
});

// 获取数据
const initData = (id: any) => {
  setPurchaseOrderDetail({ id: Number(id) }).then(res => {
    tableData.value = res.data?.itemList || [];
    applyFormRef.value.setForm(
      Object.assign({}, applyFormRef.value.getForm(), res.data || {})
    );
    rows.value = res.data?.num || 0;
    total.value = res.data?.price || 0;
  });
};

// 提交
const submitApply = () => {
  // 编辑
  setPurchaseOrderUpdate(
    Object.assign({}, applyFormRef.value.getForm(), {
      itemList: tableRef.value.getTableData()
    })
  ).then(res => {
    multiTagsStore.handleTags("splice", route.path);
    router.back();
  });
};

// 设置表格行数和出库物料总数
const setTotalData = (data: any) => {
  rows.value = data.reduce((acc: number, curr: any) => add(acc, curr.num), 0);
  total.value = data.reduce(
    (acc: number, curr: any) => add(acc, curr.price),
    0
  );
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
        <applyForm ref="applyFormRef" />
      </template>
      <template #content>
        <div class="table_box">
          <operation />
          <detailTable
            ref="tableRef"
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
              <span>采购数量：</span>
              <p class="text-[20px] font-bold">{{ rows }}</p>
            </div>
            <div class="flex flex-row items-center">
              <span>采购金额：</span>
              <p class="text-[20px] font-bold">{{ total }}</p>
            </div>
          </div>
          <el-button type="primary" @click="submitApply"
            ><span class="text-[16px]">保存</span></el-button
          >
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
