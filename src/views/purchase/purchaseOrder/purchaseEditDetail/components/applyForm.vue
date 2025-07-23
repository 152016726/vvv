<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

let form = ref({
  supplierName: "", // 供应商
  createTime: "", // 创建时间
  createName: "", // 创建人
  planArrivalDate: "", // 需求到货日期
  orderCode: "", // 采购订单号
  applyCode: "", // 采购申请单号
  planCode: "", // 采购计划单号
  memo: "" // 备注
});

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

const setForm = (opt: any) => {
  form.value = opt || {};
};

defineExpose({
  getForm: () => form.value,
  setForm
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">采购信息管理</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" /> 返回</el-button
      >
    </div>
    <el-descriptions class="pr-[80px] mb-[-12px]">
      <el-descriptions-item label="供应商：">
        {{ form.supplierName }}
      </el-descriptions-item>
      <el-descriptions-item label="创建时间：">
        {{ form.createTime }}
      </el-descriptions-item>
      <el-descriptions-item label="创建人：">
        {{ form.createName }}
      </el-descriptions-item>
      <el-descriptions-item label="需求到货日期：">
        {{ form.planArrivalDate }}
      </el-descriptions-item>
      <el-descriptions-item label="采购订单号：">
        {{ form.orderCode }}
      </el-descriptions-item>
      <el-descriptions-item label="采购申请单号：">
        {{ form.applyCode }}
      </el-descriptions-item>
      <el-descriptions-item label="采购计划单号：">
        {{ form.planCode }}
      </el-descriptions-item>
      <el-descriptions-item label="备注：">
        <el-input v-model="form.memo" type="textarea" maxlength="500" />
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<style scoped lang="scss">
.applyForm {
  overflow: hidden;
}
</style>
