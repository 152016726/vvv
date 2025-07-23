<script lang="ts" setup>
import { ref, onActivated, reactive } from "vue";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import { getPurchasePlanDetailPageList } from "@/api/purchasePlan";

defineOptions({
  name: "purchasePlanPage"
});
const tableData = ref([]);
const tableHeight = ref(0);
const pageWrapperRef = ref();
// 分页器功能
const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
});

onActivated(() => {
  const { id } = router.currentRoute.value.query;
  initData(id);
  pageWrapperRef.value.initData();
});

// 获取数据
const initData = (id: any) => {
  getPurchasePlanDetailPageList(Object.assign({}, pagination, { id })).then(rsp => {
    tableData.value = rsp.data?.records || [];
    pagination.total = rsp.data?.total || 0;
  });
};

/**
 * 分页器改变事件
 * @param value 当前页
 * @param pageSize 每页条数
 */
const handleCurrentChange = (value?: number, pageSize?: number) => {
  pagination.current = value || 1;
  pagination.size = pageSize || 20;
  const { id } = router.currentRoute.value.query;
  initData(id);
};
</script>
<template>
  <div class="main_box">
    <PageWrapper
      ref="pageWrapperRef"
      v-model:height="tableHeight"
      :isShowLine="false"
      noTopPadding
    >
      <template #header>
        <applyForm />
      </template>
      <template #content>
        <div class="main">
          <detailTable
            :list="tableData"
            :tableHeight="tableHeight"
            @handle-search="handleCurrentChange"
          />
          <div v-if="pagination.total > pagination.size" class="pagination">
            <el-pagination
              v-model:current-page="pagination.current"
              v-model:page-size="pagination.size"
              class="el-pagination"
              background
              hide-on-single-page
              layout="prev, pager, next"
              :total="pagination.total"
              @change="handleCurrentChange"
            />
          </div>
        </div>
      </template>
    </PageWrapper>
  </div>
</template>
<style lang="scss" scoped></style>
