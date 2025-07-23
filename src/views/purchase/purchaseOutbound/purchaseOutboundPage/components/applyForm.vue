<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const boundTypeList = ref([
  {
    dictLabelName: "退供出库(退货)",
    dictLabelValue: "201"
  },
  {
    dictLabelName: "退供出库(换货)",
    dictLabelValue: "211"
  }
]);

let form = ref({
  outboundCode: "",
  outboundType: "",
  purchaseOrderCode: "",
  supplierName: "",
  warehouseName: "",
  createName: "",
  createTime: "",
  memo: ""
});

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

const setForm = (opt: {}) => {
  form.value = opt || {};
};

defineExpose({
  setForm
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">退供出库信息管理</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" />&nbsp;返回</el-button
      >
    </div>
    <el-form class="form" disabled :model="form" inline label-width="80px">
      <el-form-item label="退供类型" prop="outboundType">
        <el-input
          :value="
            boundTypeList.find(
              item => item.dictLabelValue == form.outboundType
            )?.dictLabelName || ''
          "
          placeholder=""
        />
      </el-form-item>
      <el-form-item label="退供出库单号" prop="outboundCode">
        <el-input v-model="form.outboundCode" placeholder="" />
      </el-form-item>
      <el-form-item label="采购订单号" prop="purchaseOrderCode">
        <el-input v-model="form.purchaseOrderCode" placeholder="" />
      </el-form-item>
      <el-form-item label="供应商" prop="supplierName">
        <el-input v-model="form.supplierName" placeholder="" />
      </el-form-item>
      <el-form-item label="出库仓库" prop="warehouseName">
        <el-input v-model="form.warehouseName" placeholder="" />
      </el-form-item>
      <el-form-item label="创建人" prop="createName">
        <el-input v-model="form.createName" placeholder="" />
      </el-form-item>
      <el-form-item label="创建时间" prop="createTime">
        <el-input v-model="form.createTime" placeholder="" />
      </el-form-item>
      <el-form-item label="备注" prop="memo">
        <el-input v-model="form.memo" placeholder="" />
      </el-form-item>
    </el-form>
  </div>
</template>

<style scoped lang="scss">
.applyForm {
  overflow: hidden;
}
</style>
