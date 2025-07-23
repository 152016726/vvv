<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { getPurchasePlanList } from "@/api/purchase";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

const form = ref({
  planCode: "",
  planArrivalDate: "",
  memo: ""
});

const planList = ref([]);

/** 采购计划单号列表获取 */
const getPlanList = () => {
  getPurchasePlanList().then((rsp: any) => {
    planList.value = rsp.data?.planCodes || [];
  });
};

onMounted(() => {
  getPlanList();
});

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

const resetForm = () => {
  form.value = {
    planCode: "",
    planArrivalDate: "",
    memo: ""
  };
};

// 设置表单
const setForm = opt => {
  form.value = Object.assign({}, form.value, opt);
};

defineExpose({
  getForm: () => form.value,
  setForm,
  resetForm
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">采购计划信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" />&nbsp;返回</el-button
      >
    </div>
    <el-form :model="form" disabled inline>
      <el-form-item label="采购计划" prop="planCode">
        <el-select
          v-model="form.planCode"
          filterable
          placeholder="请输入"
          clearable
        >
          <el-option
            v-for="item in planList"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="需求到货日期" prop="planArrivalDate">
        <el-date-picker
          v-model="form.planArrivalDate"
          type="date"
          placeholder="请选择需求到货日期"
        />
      </el-form-item>
      <el-form-item label="备注" prop="memo">
        <el-input v-model="form.memo" placeholder="请输入内容" disabled />
      </el-form-item>
    </el-form>
  </div>
</template>
<style scoped lang="scss">
:deep(.el-form-item) {
  margin-bottom: 0;
}
</style>
