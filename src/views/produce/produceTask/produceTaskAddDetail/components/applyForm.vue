<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { getProducePlanList } from "@/api/producePlan";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

const form = ref({
  planCode: "" // 生产计划编号
});
const planCodeList = ref([]);
const formRef = ref();

const emits = defineEmits(["getPlanDetail"]);

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

/**
 * 设置表单
 * @param opt 表单对象
 */
const setForm = (opt: any) => {
  form.value = Object.assign({}, form.value, opt);
};

// 生产计划编号搜索具体方法
const getPlanCodeList = () => {
  getProducePlanList({ statusList: [0] }).then(res => {
    planCodeList.value = res.data?.planCodes || [];
  });
};

const handlePlanCodeChange = (value: string) => {
  emits("getPlanDetail", value);
};

onMounted(() => {
  getPlanCodeList();
});

defineExpose({
  getForm: () => {
    return form.value;
  },
  setForm
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">生产任务信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" /> 返回</el-button
      >
    </div>
    <el-form ref="formRef" class="pr-[30px] mb-[-16px]" :model="form" inline>
      <div>
        <el-form-item label="生产计划编号" prop="planCode">
          <el-select
            v-model="form.planCode"
            filterable
            placeholder="请输入"
            clearable
            @change="handlePlanCodeChange"
          >
            <el-option
              v-for="item in planCodeList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>
<style scoped lang="scss">
.applyForm {
  overflow: hidden;
}
</style>
