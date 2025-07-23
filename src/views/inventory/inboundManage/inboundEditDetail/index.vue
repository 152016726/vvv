<script lang="ts" setup>
import { ref, onActivated } from "vue";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import {
  getInboundDetail,
  getInboundAdd,
  setInboundUpdate
} from "@/api/inbound";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
defineOptions({
  name: "inboundEditDetail"
});
const tableData = ref([]);
const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const rows = ref(0);
const total = ref(0);
const handleCurrentChange = (obj: any) => {
  console.log(obj);
  initData(obj);
};

onActivated(() => {
  const { id } = router.currentRoute.value.query;
  if (!id) {
    applyForm.value.resetForm();
    tableData.value = [];
  }
  if (id) {
    initData(id);
  }
  pageWrapperRef.value.initData();
});

// 获取数据
const initData = (id: any) => {
  getInboundDetail({ id: Number(id) }).then(res => {
    tableData.value = res.data.itemDetailVOList;
    applyFormRef.value.setForm(
      Object.assign(applyFormRef.value.getForm(), res.data || {})
    );
    rows.value = res.data.rows || 0;
    total.value = res.data.total || 0;
  });
};

const submitApply = () => {
  // 编辑
  setInboundUpdate(Object.assign(applyFormRef.value.getForm())).then(res => {
    multiTagsStore.handleTags("splice", route.path);
    router.back();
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
        <applyForm ref="applyFormRef" @handle-search="handleCurrentChange" />
      </template>
      <template #content>
        <div class="table_box">
          <operation />
          <detailTable :list="tableData" :tableHeight="tableHeight" />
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
