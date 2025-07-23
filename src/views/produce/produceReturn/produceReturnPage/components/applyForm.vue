<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { getDictList } from "@/api/dict";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const boundTypeList = ref([]);

let form = ref({
  refundCode: "",
  taskCode: "",
  planCode: "",
  warehouseCode: "",
  warehouseName: "",
  createTime: "",
  memo: ""
});

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

const setForm = (opt: any = {}) => {
  form.value = opt || {};
};

const getInboundTypeList = () => {
  getDictList({ dictCode: "BOUND_TYPE" }).then((res: any) => {
    boundTypeList.value = res.data || [];
  });
};

onMounted(() => {
  getInboundTypeList();
});

defineExpose({
  setForm
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">退料信息管理</p>
      <el-button @click="goBack">
        <svg-icon name="rollback" size="16" />&nbsp;返回
      </el-button>
    </div>
    <el-form class="form" disabled :model="form" inline label-width="100px">
      <el-form-item label="退料申请单号" prop="purchaseOrderCode">
        <el-input v-model="form.refundCode" placeholder="" />
      </el-form-item>
      <el-form-item label="生产任务单号" prop="supplierName">
        <el-input v-model="form.taskCode" placeholder="" />
      </el-form-item>
      <el-form-item label="申请退回仓库" prop="warehouseName">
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
