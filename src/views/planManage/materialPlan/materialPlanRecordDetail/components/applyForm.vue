<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useRoute } from "vue-router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const formRef = ref(null);
const form = ref({
  warehouseNames: [], // 仓库范围
  strategyFlag: 1, // 自制/采购优先
  mrpCode: "", // 需求计划
  taskCode: "" // 执行任务号
});

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

defineExpose({
  getForm: () => {
    return form.value;
  },
  setForm: (data: any) => {
    form.value = data;
  }
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">计划信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" />&nbsp;返回</el-button
      >
    </div>
    <div class="flex flex-row items-center pb-[24px]">
      <el-form ref="formRef" disabled class="mb-[-16px]" :model="form" inline>
        <el-form-item label="需求计划" prop="mrpCode">
          <el-input v-model="form.mrpCode" />
        </el-form-item>
        <el-form-item label="执行任务号" class="mb-[-16px]" prop="taskCode">
          <el-input v-model="form.taskCode" placeholder="系统自动生成" />
        </el-form-item>
      </el-form>
    </div>
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">计划参数信息</p>
    </div>
    <div class="flex flex-row items-center">
      <el-form ref="formRef" class="mb-[-16px]" :model="form" inline>
        <el-form-item label="仓库范围" prop="warehouseCodeList">
          <div
            class="w-[200px] h-[32px] pl-[11px] pr-[11px] bg-[#f5f7fa] rounded-[4px] border border-[#dcdfe6]"
          >
            <span class="singe-line text-[#a8abb2]">{{
              form.warehouseNames.join(",")
            }}</span>
          </div>
        </el-form-item>
      </el-form>
      <div class="inline-flex items-center">
        <span class="text-[14px] text-[rgba(0,0,0,0.6)] mr-[24px]"
          >自制/采购优先</span
        >
        <el-radio-group v-model="form.strategyFlag" disabled>
          <el-radio :value="1" size="default">自制优先</el-radio>
          <el-radio :value="2" size="default">采购优先</el-radio>
        </el-radio-group>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.applyForm {
  overflow: hidden;
  .el-textarea {
    --el-textarea-height: 32px;
  }
  .error-tag {
    display: inline-flex;
    width: 17.5px;
    height: 17.5px;
    border-radius: 17.5px;
    background-color: #ed7b2f;
    color: #fff;
    font-size: 12px;
    align-items: center;
    justify-content: center;
    font-style: normal;
  }
  .tag {
    line-height: 36px;
    font-style: normal;
    font-size: 12px;
    color: rgba(0, 0, 0, 0.6);
  }
}
</style>
