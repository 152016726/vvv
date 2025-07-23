<script lang="ts" setup>
import { ref, onActivated } from "vue";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { getProducePlanDetail } from "@/api/producePlan";
import { setProduceTaskCreateTask } from "@/api/produceTask";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import router from "@/router";
import { useMessage } from "@/hooks/useMessage";
import { useRoute } from "vue-router";
import overDialog from "./components/overDialog.vue";

const { createNotification } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

defineOptions({
  name: "produceTaskAddDetail"
});
const tableData = ref([]);
const originTableData = ref([]);
const detailTableRef = ref(null);

const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const overDialogRef = ref(null);
const overTableData = ref([]);

onActivated(() => {
  pageWrapperRef.value.initData();
});

// 提交
const submitApply = () => {
  // 新增生产计划
  const itemList = detailTableRef.value.getTableData();
  const result = itemList.filter(val => val.num > 0);
  if (result.length === 0) {
    createNotification({ message: "请先填写生产物料数量" });
    return;
  }
  overTableData.value = result;
  overDialogRef.value.open();
};

// 确认提交数据
const submitData = () => {
  const produceNumMap = {};
  overTableData.value.forEach(val => {
    produceNumMap[val.id] = val.num;
  });
  const opts = Object.assign(applyFormRef.value.getForm(), {
    produceNumMap
  });
  setProduceTaskCreateTask(opts).then(res => {
    overDialogRef.value.close();
    createNotification({ message: res.msg, type: "success" });
    multiTagsStore.handleTags("splice", route.path);
    router.back();
  });
};

// 获取生产计划详情
const getPlanDetail = (planCode: number) => {
  getProducePlanDetail({
    planCode
  }).then(res => {
    const result = (res.data?.items || []).map(val => {
      val.num = val.unProducedNum;
      return val;
    });
    tableData.value = result;
    originTableData.value = result;
  });
};

// 设置表格数据
const setTableData = (data: any) => {
  tableData.value = data;
};

// 物料明细查询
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
        <applyForm ref="applyFormRef" @getPlanDetail="getPlanDetail" />
      </template>
      <template #content>
        <div class="table_box">
          <operation @handleSearch="handleSearch" />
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
          <el-button type="primary" @click="submitApply"
            ><span class="text-[16px]">创建生产任务</span></el-button
          >
        </section>
      </template>
    </PageWrapper>
    <overDialog
      ref="overDialogRef"
      :list="overTableData"
      @submit="submitData"
    />
  </div>
</template>
<style lang="scss" scoped></style>
