<script lang="ts" setup>
import { ref, onActivated } from "vue";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import { getMrpTaskPageList } from "@/api/mrp";
import { getDictList } from "@/api/dict";

defineOptions({
  name: "materialPlanRecordPage"
});
const tableData = ref([]);

const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const pagination = ref({
  current: 1,
  size: 20,
  total: 0
});
const mrpCode = ref();
const isCloseList = ref([]);
const enableFlagList = ref();

onActivated(() => {
  const { mrpCode: code } = router.currentRoute.value.query;
  mrpCode.value = code as string;
  initData();
  pageWrapperRef.value.initData();
  getIsCloseList();
  getEnableFlagList();
});

// 获取数据
const initData = () => {
  getMrpTaskPageList(
    Object.assign(
      {
        size: pagination.value.size,
        current: pagination.value.current,
        mrpCode: mrpCode.value
      },
      { ...applyFormRef.value.getForm() }
    )
  ).then((rsp: any) => {
    pagination.value.total = rsp.data.total;
    tableData.value = rsp.data.records || [];
  });
};

/**
 * 分页器改变事件
 * @param value 当前页
 * @param pageSize 每页大小
 */
const handleCurrentChange = (value?: number, pageSize?: number) => {
  pagination.value.current = value || 1;
  pagination.value.size = pageSize || 20;
  initData();
};

const getEnableFlagList = () => {
  getDictList({ dictCode: "MRP_TASK_ENABLE_FLAG" }).then((res: any) => {
    enableFlagList.value = res.data || [];
    enableFlagList.value.unshift({
      dictLabelValue: "",
      dictLabelName: "全部"
    });
  });
};

const getIsCloseList = () => {
  getDictList({ dictCode: "MRP_TASK_STATUS" }).then((res: any) => {
    isCloseList.value = res.data || [];
    isCloseList.value.unshift({
      dictLabelValue: "",
      dictLabelName: "全部"
    });
  });
};
</script>
<template>
  <div class="main_box">
    <PageWrapper
      ref="pageWrapperRef"
      v-model:height="tableHeight"
      :isShowLine="false"
      :noTopPadding="true"
    >
      <template #header>
        <applyForm
          ref="applyFormRef"
          :mrpCode="mrpCode"
          :isCloseList="isCloseList"
          :enableFlagList="enableFlagList"
          @handle-search="handleCurrentChange"
        />
      </template>
      <template #content>
        <div class="main">
          <detailTable
            :list="tableData"
            :tableHeight="tableHeight"
            :isCloseList="isCloseList"
            :enableFlagList="enableFlagList"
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
