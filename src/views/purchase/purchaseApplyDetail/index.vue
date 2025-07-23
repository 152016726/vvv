<script setup lang="ts">
import { ref, onActivated } from "vue";
import router from "@/router";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import detailTable from "./components/detailTable.vue";
import operation from "./components/operation.vue";
import {
  getPurchaseApplyDetail,
  setPurchaseApplyAdd,
  setPurchaseApplyPurchasePlanDetail
} from "@/api/purchase";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { useMessage } from "@/hooks/useMessage";
import { add } from "@/utils/caculate";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const { createNotification } = useMessage();

defineOptions({
  name: "purchaseApplyDetail"
});

const tableData = ref([]);

const tableHeight = ref(0);
const pageWrapperRef = ref();
const applyFormRef = ref(null);
const num = ref(0);
const price = ref(0);

/** 选择采购计划 */
const choosePlanCode = (planCode: any) => {
  setPurchaseApplyPurchasePlanDetail({ planCode }).then(rsp => {
    tableData.value = rsp.data || [];
  });
};

onActivated(() => {
  pageWrapperRef.value.initData();
});

// 提交申请
const submitApply = () => {
  applyFormRef.value.validateForm().then(() => {
    const i = tableData.value.findIndex((item: any) => {
      return item.itemAllocationList?.some(
        allocation => !allocation.supplierCode
      );
    });
    const y = tableData.value.findIndex((item: any) => {
      return item.itemAllocationList?.some(allocation => !allocation.unitPrice);
    });
    if (i !== -1) {
      createNotification({
        type: "error",
        message: `第${i + 1}行供应商不能为空`
      });
      return;
    }
    if (y !== -1) {
      createNotification({
        type: "error",
        message: `第${y + 1}行采购单价不能为空`
      });
      return;
    }
    const result = tableData.value.map((item: any) => {
      // 过滤掉采购数量为0的供应商物料
      let num = 0, price = 0;
      item.itemAllocationList = item.itemAllocationList?.filter(
        (allocation: any) => {
          if (allocation.num > 0) {
            num = add(num, allocation.num);
          }
          if (allocation.price > 0) {
            price = add(price, allocation.price);
          }
          return allocation.num > 0;
        }
      );
      // 过滤掉供应商物料为空的行
      if (!item.itemAllocationList || item.itemAllocationList?.length === 0) {
        return null;
      }
      item.num = num;
      item.price = price;
      return item;
    });
    const items = result.filter(item => !!item);
    if (items.length === 0) {
      createNotification({
        type: "error",
        message: "请添加采购数量大于0的供应商物料"
      });
      return;
    }
    setPurchaseApplyAdd(
      Object.assign(applyFormRef.value.getForm(), {
        items: items,
        num: num.value,
        price: price.value
      })
    ).then(rsp => {
      multiTagsStore.handleTags("splice", route.path);
      router.back();
    });
  });
};

const addDom = (row: any, callback: () => void) => {
  const isExist = tableData.value.some(
    (item: any) =>
      item.materialCode + item.materialSpecsId ===
      row.materialCode + row.materialSpecsId
  );
  if (isExist) {
    createNotification({
      type: "error",
      message: "物料已存在"
    });
    return;
  }
  tableData.value.unshift(
    Object.assign({}, row, {
      materialCode: row.materialCode,
      materialName: row.materialName,
      materialSpecsId: row.materialSpecsId,
      materialSpecs: row.materialSpecsName,
      unit: row.unit,
      planNum: 0, // 计划采购数量
      num: 0, // 已采数量(净入库+在途)
      price: 0, // 采购金额
      itemAllocationList: [
        {
          supplierCode: null, // 供应商编码
          supplierName: "", // 供应商名称
          num: 0, // 采购数量
          unitPrice: 0, // 采购单价
          price: 0, // 采购金额
          sampleNum: 0 // 赠品数量
        }
      ]
    })
  );
  callback && callback();
};

// 设置表格行数和出库物料总数
const setTotalData = (data: any) => {
  num.value = data.reduce((acc: number, curr: any) => {
    return add(
      acc,
      curr.itemAllocationList?.reduce((ggg: number, curr: any) => {
        return add(ggg, curr.num);
      }, 0)
    );
  }, 0);
  price.value = data.reduce((acc: number, curr: any) => {
    return add(
      acc,
      curr.itemAllocationList?.reduce((ggg: number, curr: any) => {
        return add(ggg, curr.price);
      }, 0)
    );
  }, 0);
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
        <applyForm ref="applyFormRef" @handle-search="choosePlanCode" />
      </template>
      <template #content>
        <div class="table_box">
          <operation @addDom="addDom" />
          <detailTable
            v-model:list="tableData"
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
            <div class="flex flex-row items-center mr-[80px]">
              <span>申请单采购量：</span>
              <p class="text-[20px] font-bold">{{ num }}</p>
            </div>
            <div class="flex flex-row items-center">
              <span>申请单采购金额：</span>
              <p class="text-[20px] font-bold">{{ price }}</p>
            </div>
          </div>
          <el-button type="primary" @click="submitApply"
            ><span class="text-[16px]">提交申请</span></el-button
          >
        </section>
      </template>
    </PageWrapper>
  </div>
</template>
<style scoped lang="scss"></style>
