<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import { setPurchaseInboundAdd } from "@/api/purchase";
import { useMessage } from "@/hooks/useMessage";
import { getInboundPurchaseOrderItemDetail } from "@/api/purchase";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { add } from "@/utils/caculate";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const { createNotification } = useMessage();
defineOptions({
  name: "purchaseInboundAddDetail"
});
const tableData = ref([]);

const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const tableRef = ref(null);
const preWarehouseCode = ref("");
const rows = ref(0);
const visible = ref(false);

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
    getInboundPurchaseOrderItemDetail({
      orderCode: opts.purchaseOrderCode,
      warehouseCode: opts.warehouseCode
    }).then((rsp: any) => {
      tableData.value = (rsp.data?.allocationList || []).map(item => {
        item.pNum = item.num;
        item.num = item.transitNum;
        return item;
      });
    });
  }
};

// 提交
const submitApply = () => {
  applyFormRef.value.validateForm().then(() => {
    setPurchaseInboundAdd(
      Object.assign({}, applyFormRef.value.getForm(), {
        itemList: tableRef.value.getTableData()
      })
    ).then(rsp => {
      if (rsp.code === 0) {
        createNotification({ type: "success", message: rsp.msg });
        visible.value = false;
        multiTagsStore.handleTags("splice", route.path);
        router.back();
      }
    });
  });
};

const setTotalData = (data: any) => {
  rows.value = data.length;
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
            :preWarehouseCode="preWarehouseCode"
            @setTotalData="setTotalData"
          />
        </div>
      </template>
      <template #footer>
        <section
          class="flex flex-row justify-between pb-[16px] pt-[16px] pr-[24px] pl-[24px] bg-white rounded-t-[8px]"
        >
          <div class="flex flex-row" />

          <el-button type="primary" @click="visible = true">提交</el-button>
        </section>
      </template>
    </PageWrapper>
    <el-dialog v-model="visible" title="提交" width="480">
      <el-form class="diy-dialog pt-[16px] pb-[16px] pl-[16px] pr-[16px]">
        <el-form-item label="本次采购入库供应商：">
          {{ applyFormRef.getForm().supplierName }}
        </el-form-item>
        <el-form-item label="本次入库物料数：">
          {{ tableData.length }}
        </el-form-item>
        <el-form-item label="本次入库量：">
          {{ tableData.reduce((acc, curr) => add(acc, curr.num), 0) }}
        </el-form-item>
        <el-form-item label="本次异动数量：">
          {{
            tableData.reduce(
              (acc, curr) =>
                add(acc, curr.stockAbnormalList?.[0]?.abnormalNum || 0),
              0
            )
          }}
        </el-form-item>
      </el-form>
      <template #footer>
        <div
          class="flex flex-row justify-end pt-[16px] pb-[16px] pl-[16px] pr-[16px]"
        >
          <el-button type="primary" @click="submitApply">提交</el-button>
          <el-button @click="visible = false">取消</el-button>
        </div>
      </template>
    </el-dialog>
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
