<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { setPurchaseOutboundAdd } from "@/api/purchase";
import { useMessage } from "@/hooks/useMessage";
import { getPurchaseOutboundDetailByPurchaseOrderCode } from "@/api/purchase";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { add } from "@/utils/caculate";
import { purchasExchangeType, purchasReturnType } from "@/utils/staticData";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const { createNotification, createConfirm } = useMessage();
defineOptions({
  name: "purchaseOutboundAddDetail"
});
const tableData = ref([]);

const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const tableRef = ref(null);
const boundType = ref(purchasExchangeType);

onMounted(() => {
  pageWrapperRef.value.initData();
});

/**
 * 获取表格数据
 * @param isClear 是否清空表格数据
 */
const getTableList = (isClear: boolean = false) => {
  if (isClear) {
    tableData.value = [];
  } else {
    const opts = applyFormRef.value.getForm();
    getPurchaseOutboundDetailByPurchaseOrderCode({
      orderCode: opts.purchaseOrderCode
    }).then((rsp: any) => {
      tableData.value = (rsp.data?.itemList || []).map(item => {
        item.allocationList = item.allocationList.map(val => {
          val.num = null;
          return val;
        });
        return item;
      });
    });
  }
};

// 提交校验
const submitData = () => {
  applyFormRef.value.validateForm().then(() => {
    tableRef.value
      .validateForm()
      .then(() => {
        if (boundType.value === purchasReturnType) {
          createConfirm({
            title: "提示",
            center: false,
            message: "本次退供出库包含退料，提交后请通知采购部门到【采购申请】模块申请采购差额物料。",
            confirmButtonText: "确定",
            cancelButtonText: "取消"
          }).then(() => {
            submitApply();
          });
        } else {
          submitApply();
        }
      })
      .catch(() => {
        createNotification({
          type: "error",
          message: `本次${boundType.value === purchasReturnType ? "退货" : "换货"}数量不能为空或0`
        });
      });
  });
};

// 提交
const submitApply = () => {
  setPurchaseOutboundAdd(
    Object.assign({}, applyFormRef.value.getForm(), {
      itemList: tableRef.value.getTableData()
    })
  ).then(rsp => {
    if (rsp.code === 0) {
      createNotification({ type: "success", message: rsp.msg });
      multiTagsStore.handleTags("splice", route.path);
      router.back();
    }
  });
};

const setTotalData = (data: any) => {
  tableData.value = data;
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
          v-model:boundType="boundType"
          @getTableList="getTableList"
        />
      </template>
      <template #content>
        <div class="table_box">
          <operation />
          <detailTable
            ref="tableRef"
            :list="tableData"
            :tableHeight="tableHeight"
            :boundType="boundType"
            @setTotalData="setTotalData"
          />
        </div>
      </template>
      <template #footer>
        <section
          class="flex flex-row justify-between pb-[16px] pt-[16px] pr-[24px] pl-[24px] bg-white rounded-t-[8px]"
        >
          <div class="flex flex-row" />

          <el-button type="primary" @click="submitData">提交</el-button>
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
<style lang="scss" scoped>
.diy-dialog {
  :deep(.el-form-item__label) {
    font-weight: normal;
    padding-right: 0;
    height: 24px;
    line-height: 24px;
  }
  :deep(.el-form-item) {
    margin-bottom: 0;
  }
  :deep(.el-form-item__content) {
    color: rgba(0, 0, 0, 0.9);
    height: 24px;
    line-height: 24px;
  }
}
</style>
