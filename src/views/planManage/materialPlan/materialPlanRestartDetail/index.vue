<script lang="ts" setup>
import { ref, onMounted } from "vue";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { getMrpReExecute, getMrpDetail } from "@/api/mrp";
import { useMessage } from "@/hooks/useMessage";
import { add } from "@/utils/caculate";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import router from "@/router";

const { createNotification, createSuccessModal } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

defineOptions({
  name: "materialPlanRestartDetail"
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

onMounted(() => {
  const { id } = route.query;
  if (id) {
    getMrpDetail({ id }).then((rsp: any) => {
      const {
        mrpCode,
        strategyFlag,
        warehouseNames,
        batchList: list,
        itemList
      } = rsp.data || {};
      batchList.value = list;
      itemList.value = itemList;
      applyFormRef.value.setForm({
        warehouseNames,
        strategyFlag,
        mrpCode
      });
      setTotalData(itemList);
    });
  }
  pageWrapperRef.value.initData();
});

// 提交
const submitApply = () => {
  const { id } = route.query;
  getMrpReExecute({ id }).then(() => {
    createSuccessModal({
      title: "信息确认",
      message: "执行操作处理中，请稍后通过【物料需求计划执行记录】查看执行结果",
      type: "success",
      beforeClose: (action, instance, done) => {
        cancel();
        done();
      }
    });
  });
};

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

const cancel = () => {
  router.push("/plan/materialPlan");
  multiTagsStore.handleTags("splice", route.path);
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
            :tableData="itemList"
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
          <div class="flex flex-row">
            <el-button type="primary" @click="submitApply">执行</el-button>
            <el-button class="cancel-btn" @click="cancel">取消</el-button>
          </div>
        </section>
      </template>
    </PageWrapper>
    <!-- <el-dialog title="信息确认" v-model="dialogVisible">
      <div class="flex flex-row">
        <div class="flex flex-row items-center">
          <span class="text-[14px] text-[rgba(0,0,0,0.6)]">交付订单数：</span>
        </div>
      </div>
    </el-dialog> -->
  </div>
</template>
<style lang="scss" scoped>
.cancel-btn {
  background-color: #e7e7e7;
  color: rgba(0, 0, 0, 0.9);
  border-color: #e7e7e7;
}
</style>
