<script setup lang="ts">
import { ref, onActivated } from "vue";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { getPurchaseApplyDetail } from "@/api/purchase";

defineOptions({
  name: "purchaseApplyWatchDetail"
});

const tableData = ref([]);

const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const num = ref(0);
const price = ref(0);

onActivated(() => {
  const { id } = router.currentRoute.value.query;
  if (!id) {
    applyForm.value.resetForm();
    tableData.value = [];
  }
  id && initData(id);
  pageWrapperRef.value.initData();
});

// 获取数据
const initData = (id: any) => {
  getPurchaseApplyDetail({ id: Number(id) }).then(rsp => {
    applyFormRef.value.setForm(rsp.data || {});
    tableData.value = rsp.data.items || [];
    num.value = rsp.data.num;
    price.value = rsp.data.price;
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
          <detailTable v-model:list="tableData" :tableHeight="tableHeight" />
        </div>
      </template>
      <template #footer>
        <section
          class="flex flex-row justify-between pb-[16px] pt-[16px] pr-[24px] pl-[24px] bg-white rounded-t-[8px]"
        >
          <div class="flex flex-row">
            <div class="flex flex-row items-center mr-[80px]">
              <span>申请单采购量：</span>
              <p class="text-[20px] font-bold">{{ num }}</p>
            </div>
            <div class="flex flex-row items-center">
              <span>申请单采购金额：</span>
              <p class="text-[20px] font-bold">{{ price }}</p>
            </div>
          </div>
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
<style scoped lang="scss"></style>
