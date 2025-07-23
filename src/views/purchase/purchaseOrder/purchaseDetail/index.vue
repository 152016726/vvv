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

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
defineOptions({ name: "purchaseDetail" });
const tableData = ref([]);
const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const rows = ref(0);
const total = ref(0);
const orderCode = ref("");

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
      Object.assign(applyFormRef.value.getForm(), res.data || {})
    );
    rows.value = res.data?.num || 0;
    total.value = res.data?.price || 0;
    orderCode.value = res.data?.orderCode || "";
  });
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
            :list="tableData"
            :tableHeight="tableHeight"
            :orderCode="orderCode"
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
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
