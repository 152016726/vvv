<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();

const emits = defineEmits(["handleSearch"]);
const props = defineProps({
  mrpCode: {
    type: String,
    default: ""
  },
  isCloseList: {
    type: Array,
    default: () => []
  },
  enableFlagList: {
    type: Array,
    default: () => []
  }
});

let form = ref({
  status: "", // 执行状态
  enableFlag: "" // 启用状态
});

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.push({
    name: "materialPlan"
  });
};

const getForm = () => {
  return form.value;
};

const handleReset = () => {
  form.value = {
    status: "",
    enableFlag: ""
  };
  emits("handleSearch");
};

defineExpose({
  getForm
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">执行信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" />&nbsp;返回</el-button
      >
    </div>
    <el-form class="form" :model="form" inline label-width="80px">
      <el-form-item label="需求计划">
        <el-input :value="props.mrpCode" placeholder="" disabled />
      </el-form-item>
      <el-form-item label="执行状态" prop="status">
        <el-select v-model="form.status" class="diy-select" placeholder="全部">
          <el-option
            v-for="item in props.isCloseList"
            :key="item.dictLabelValue"
            :value="item.dictLabelValue"
            :label="item.dictLabelName"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="启用状态" prop="enableFlag">
        <el-select
          v-model="form.enableFlag"
          class="diy-select"
          placeholder="全部"
        >
          <el-option
            v-for="item in props.enableFlagList"
            :key="item.dictLabelValue"
            :value="item.dictLabelValue"
            :label="item.dictLabelName"
          />
        </el-select>
      </el-form-item>
      <el-button type="primary" @click="emits('handleSearch')">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </el-form>
  </div>
</template>

<style scoped lang="scss">
.applyForm {
  overflow: hidden;
  .form {
    width: 100%;
    :deep(.el-form-item) {
      margin-bottom: 8px;
    }
  }
  .diy-select {
    --el-text-color-placeholder: rgba(0, 0, 0, 0.6);
  }
}
</style>
