<script setup lang="ts">
import { ref, onActivated } from "vue";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import router from "@/router";
import {
  setPurchaseOrderDetail,
  setPurchaseOrderDeliver
} from "@/api/purchase";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { useMessage } from "@/hooks/useMessage";
import { add } from "@/utils/caculate";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

defineOptions({ name: "purchaseDeliveryDetail" });
const tableData = ref([]);
const tableHeight = ref(0);
const pageWrapperRef = ref(null);
const applyFormRef = ref(null);
const tableRef = ref(null);
const { createNotification } = useMessage();

onActivated(() => {
  const { id } = router.currentRoute.value.query;
  if (id) {
    initData(id);
  }
  pageWrapperRef.value.initData();
});

// 获取数据
const initData = (id: any) => {
  setPurchaseOrderDetail({ id: Number(id) }).then(res => {
    tableData.value = res.data?.itemList || [];
    applyFormRef.value.setForm(
      Object.assign(applyFormRef.value.getForm(), res.data || {})
    );
  });
};

const handleCancel = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};
// 确认
const handleConfirm = () => {
  const result = [];
  const idx = tableRef.value.getTableData().findIndex(val => {
    let total = 0;
    val.allocationList.forEach(n => {
      if (n.num) {
        total = add(total, n.num);
        result.push({
          itemId: n.itemId,
          warehouseCode: n.warehouseCode,
          num: n.num,
          materialCode: val.materialCode,
          materialSpecsId: val.materialSpecsId
        });
      }
    });
    return total !== Number(val.num);
  });
  if (idx !== -1) {
    createNotification({
      type: "error",
      message: `第${idx + 1}行目标仓库采购数量之和必须等于合计采购数量，请检查`
    });
    return;
  }
  setPurchaseOrderDeliver({ list: result }).then(res => {
    handleCancel();
    createNotification({
      type: "success",
      message: res.msg
    });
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
        <applyForm ref="applyFormRef" />
      </template>
      <template #content>
        <div class="table_box">
          <operation />
          <detailTable
            ref="tableRef"
            :list="tableData"
            :tableHeight="tableHeight"
          />
        </div>
      </template>
      <template #footer>
        <section
          class="flex flex-row justify-end pb-[24px] pt-[24px] pr-[24px] pl-[24px] bg-white rounded-t-[8px]"
        >
          <div class="flex flex-row">
            <el-button type="primary" @click="handleConfirm">确认</el-button>
            <el-button @click="handleCancel">取消</el-button>
          </div>
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
