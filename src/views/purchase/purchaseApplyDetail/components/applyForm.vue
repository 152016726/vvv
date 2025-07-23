<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { getPurchasePlanList } from "@/api/purchase";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

const emits = defineEmits(["handleSearch"]);

const form = ref({
  planCode: "",
  planArrivalDate: "",
  memo: ""
});

const formRef = ref();

const rules = ref({
  planCode: [{ required: true, message: "请选择采购计划", trigger: "change" }],
  planArrivalDate: [
    { required: true, message: "请选择需求到货日期", trigger: "change" }
  ]
});

const planList = ref([]);

/** 采购计划单号列表获取 */
const getPlanList = () => {
  getPurchasePlanList({ statusList: [0, 1] }).then((rsp: any) => {
    planList.value = rsp.data?.planCodes || [];
  });
};

onMounted(() => {
  getPlanList();
});

const planCodeChange = (planCode: any) => {
  emits("handleSearch", planCode);
};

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

// 表单验证
const validateForm = () => {
  return new Promise((resolve, reject) => {
    formRef.value.validate((valid: any) => {
      if (valid) {
        resolve();
      } else {
        reject();
      }
    });
  });
};

defineExpose({
  getForm: () => form.value,
  resetForm,
  setForm,
  validateForm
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
    <el-form ref="formRef" :model="form" :rules="rules" inline>
      <el-form-item label="采购计划" prop="planCode">
        <el-select
          v-model="form.planCode"
          filterable
          placeholder="请输入"
          clearable
          @change="planCodeChange"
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
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
      <el-form-item label="备注" prop="memo">
        <el-input
          v-model="form.memo"
          placeholder="请输入内容"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
    </el-form>
  </div>
</template>
<style scoped lang="scss">
:deep(.el-form-item) {
  margin-bottom: 0;
}
</style>
