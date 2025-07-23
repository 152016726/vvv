<script lang="ts" setup>
import { ref, onMounted, unref } from "vue";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import {
  getMrpTaskDetail,
  getMrpTaskEnable,
  getMrpResultPageList
} from "@/api/mrp";
import { useMessage } from "@/hooks/useMessage";
import { useRoute } from "vue-router";
import router from "@/router";
import { handleAliveRoute } from "@/router/utils";
import { getPurchasePlanDetailPageList } from "@/api/purchasePlan";
import { getProducePlanDetailPageList } from "@/api/producePlan";

const STATUS_SUCCESS = 2; // 执行成功
const FLAG_WAIT = 0; // 待启用

const { createSuccessModal, createConfirm, createErrorModal } = useMessage();
const route = useRoute();

defineOptions({
  name: "materialPlanRecordDetail"
});
const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const tableRef = ref(null);
const deliveryCount = ref(0);
const customerCount = ref(0);
const materialCount = ref(0);
const batchList = ref([]);
const itemList = ref([]);
const status = ref(0);
const enableFlag = ref(0);
const batchCodeList = ref([]); // 交付批次号列表
const mrpCode = ref("");
const producePlanCode = ref("");
const purchasePlanCode = ref("");

onMounted(() => {
  const { id } = route.query;
  if (id) {
    getMrpTaskDetail({ id }).then((rsp: any) => {
      const {
        mrpCode: code,
        strategyFlag,
        warehouseNames,
        batchList: list,
        batchCodeList: codeList,
        taskCode,
        status: a,
        enableFlag: b,
        productionPlanCode: c,
        purchasePlanCode: d
      } = rsp.data || {};
      batchList.value = list || [];
      batchCodeList.value = codeList || [];
      mrpCode.value = code;
      status.value = a;
      enableFlag.value = b;
      producePlanCode.value = c;
      purchasePlanCode.value = d;
      applyFormRef.value.setForm({
        warehouseNames,
        strategyFlag,
        mrpCode,
        taskCode
      });
    });
  }
  pageWrapperRef.value.initData();
});

// 提交
const submitApply = () => {
  const { id } = route.query;
  createConfirm({
    title: "物料需求计划启用确认",
    message: `本次启用会将全部关联交付批次的物料需求转为具体的生产和采购计划，其余执行成功待启用的执行记录将同步取消，请确认物料需求计划${row.mrpCode}是否启用`,
    type: "warning",
    confirmButtonText: "确认",
    cancelButtonText: "取消"
  }).then(() => {
    getMrpTaskEnable({
      id
    })
      .then((rsp: any) => {
        createSuccessModal({
          title: "信息确认",
          message: `物料需求计划${row.mrpCode}启用成功,生成生产计划：${row.productionPlanCount}条，生成采购计划：${row.purchasePlanCount}条`,
          type: "success",
          beforeClose: (action, instance, done) => {
            done();
            // 页面重新加载
            onFresh();
          }
        });
      })
      .catch(err => {
        createErrorModal({
          title: "信息确认",
          message: `物料需求计划${row.mrpCode}启用失败，错误提示${err.msg}`,
          type: "error"
        });
      });
  });
};

/** 刷新路由 */
function onFresh() {
  const { fullPath, query } = unref(route);
  router.replace({
    path: "/redirect" + fullPath,
    query
  });
  handleAliveRoute(route as ToRouteType, "refresh");
}

// 设置表格行数和盘点物料总数
const setTotalData = (data: any) => {
  let deliveryList = [],
    customerList = [],
    materialList = [];
  data.forEach((item: any) => {
    deliveryList.push(item.deliverCode);
    customerList.push(item.customerCode);
    materialList.push(item.materialCode + item.materialSpecs);
  });
  const uniqueDeliveryList = [...new Set(deliveryList)];
  const uniqueCustomerList = [...new Set(customerList)];
  const uniqueMaterialList = [...new Set(materialList)];
  deliveryCount.value = uniqueDeliveryList.length;
  customerCount.value = uniqueCustomerList.length;
  materialCount.value = uniqueMaterialList.length;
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
          <operation :tableData="batchList" />
          <detailTable
            ref="tableRef"
            :mrpCode="mrpCode"
            :batchCodeList="batchCodeList"
            :tableData="itemList"
            :tableHeight="tableHeight"
            :producePlanCode="producePlanCode"
            :purchasePlanCode="purchasePlanCode"
            @setTotalData="setTotalData"
          />
        </div>
      </template>
      <template #footer>
        <section
          class="flex flex-row justify-between pb-[16px] pt-[16px] pr-[24px] pl-[24px] bg-white rounded-t-[8px]"
        >
          <div class="flex flex-row">
            <div class="flex flex-row items-center mr-[17px]">
              <span class="text-[14px] text-[rgba(0,0,0,0.6)]"
                >交付订单数：</span
              >
              <p class="text-[20px] font-bold">{{ deliveryCount }}</p>
            </div>
            <div class="flex flex-row items-center mr-[17px]">
              <span class="text-[14px] text-[rgba(0,0,0,0.6)]">客户数：</span>
              <p class="text-[20px] font-bold">{{ customerCount }}</p>
            </div>
            <div class="flex flex-row items-center">
              <span class="text-[14px] text-[rgba(0,0,0,0.6)]"
                >规格物料总数：</span
              >
              <p class="text-[20px] font-bold">{{ materialCount }}</p>
            </div>
          </div>
          <div
            v-if="status === STATUS_SUCCESS && enableFlag === FLAG_WAIT"
            class="flex flex-row items-center"
          >
            <span class="text-[14px] text-[rgba(0,0,0,0.6)] mr-[24px]"
              >执行成功，计划待启用</span
            >
            <el-button type="primary" @click="submitApply">启用</el-button>
          </div>
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
<style lang="scss" scoped>
.cancel-btn {
  background-color: #e7e7e7;
  color: rgba(0, 0, 0, 0.9);
  border-color: #e7e7e7;
}
</style>
