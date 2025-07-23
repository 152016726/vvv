<script lang="ts" setup>
import { ref, onMounted } from "vue";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { setStocktakingOrderAdd } from "@/api/stocktakingOrder";
import { useMessage } from "@/hooks/useMessage";
import { add } from "@/utils/caculate";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import router from "@/router";

const { createNotification } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

defineOptions({
  name: "inventoryCountPage"
});
const tableData = ref([]);

const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const tableRef = ref(null);
const rows = ref(0);
const total = ref(0);
const preWarehouseCode = ref(""); // 上一次选择的仓库

onMounted(() => {
  pageWrapperRef.value.initData();
});

// 提交
const submitApply = () => {
  applyFormRef.value.validateForm().then(() => {
    setStocktakingOrderAdd(
      Object.assign({}, applyFormRef.value.getForm(), {
        itemList: tableRef.value.getTableData()
      })
    ).then(rsp => {
      if (rsp.code === 0) {
        createNotification({
          title: "温馨提示",
          message: rsp.msg,
          type: "success"
        });
        multiTagsStore.handleTags("splice", route.path);
        router.back();
      }
    });
  });
};

// 设置表格行数和盘点物料总数
const setTotalData = (data: any) => {
  rows.value = data.length;
  total.value = data.reduce((acc: number, curr: any) => add(acc, curr.num), 0);
};

const openChooseMaterialDialog = () => {
  tableRef.value.openChooseMaterialDialog();
};

const clearTableData = () => {
  tableRef.value.clearTableData();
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
          v-model:preWarehouseCode="preWarehouseCode" 
          :rows="rows"
          @openChooseMaterialDialog="openChooseMaterialDialog"
          @clearTableData="clearTableData"
        />
      </template>
      <template #content>
        <div class="table_box">
          <operation />
          <detailTable
            ref="tableRef"
            :list="tableData"
            :tableHeight="tableHeight"
            :preWarehouseCode="preWarehouseCode"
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
              <span>待盘物料记录行数：</span>
              <p class="text-[20px] font-bold">{{ rows }}</p>
            </div>
            <div class="flex flex-row items-center mr-[80px]">
              <span>待盘点物料总数：</span>
              <p class="text-[20px] font-bold">{{ total }}</p>
            </div>
          </div>
          <el-button type="primary" @click="submitApply">提交</el-button>
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
<style lang="scss" scoped></style>
