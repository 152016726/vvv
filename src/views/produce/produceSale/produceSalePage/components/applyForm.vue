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
  deliverCode: "",
  customerName: "",
  warehouseName: "",
  createName: "",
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
      <p class="text-[16px] font-bold">出库信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" />&nbsp;返回</el-button
      >
    </div>
    <el-form class="form" disabled :model="form" inline label-width="80px">
      <el-form-item label="交付订单编号" prop="deliverCode" label-width="96px">
        <el-input v-model="form.deliverCode" placeholder="" />
      </el-form-item>
      <el-form-item label="客户名称" prop="customerName">
        <el-input v-model="form.customerName" placeholder="" />
      </el-form-item>
      <el-form-item label="创建人" prop="createName">
        <el-input v-model="form.createName" placeholder="" />
      </el-form-item>
      <el-form-item label="出库仓库" prop="warehouseName" label-width="96px">
        <el-input v-model="form.warehouseName" placeholder="" />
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
