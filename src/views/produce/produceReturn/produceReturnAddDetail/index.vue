<script lang="ts" setup>
import { ref, onActivated } from "vue";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { produceRefundAdd } from "@/api/produceReturn";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { useMessage } from "@/hooks/useMessage";

const { createNotification, createConfirm } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

defineOptions({
  name: "produceReturnAddDetail"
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
    createNotification({ message: "缺少退料物料" });
    return;
  }
  detailTableRef.value
    .validateForm()
    .then(() => {
      createConfirm({
        message: "确定申请退料出库？",
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      }).then(() => {
        submitData();
      });
    })
    .catch(() => {
      createNotification({ message: "请先填写申请退料数量" });
    });
};

/**
 * 提交数据
 */
const submitData = () => {
  const itemList = detailTableRef.value.getTableData();
  const opts = Object.assign(applyFormRef.value.getForm(), {
    itemList: itemList.map((item: any) => {
      return {
        ...item,
        allocationList: item.warehouseList.map((val: any) => ({
          warehouseCode: val.warehouseCode,
          num: val.num
        }))
      };
    })
  });
  produceRefundAdd(opts).then(res => {
    createNotification({ message: res.msg, type: "success" });
    multiTagsStore.handleTags("splice", route.path);
    router.back();
  });
};

// 设置表格数据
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
          <operation />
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
