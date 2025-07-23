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
  inboundType: "",
  applyCode: "",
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
      <p class="text-[16px] font-bold">领料申请信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" />&nbsp;返回</el-button
      >
    </div>
    <el-form class="form" disabled :model="form" inline label-width="80px">
      <el-form-item label="入库类型" prop="inboundType">
        <el-input
          :value="
            boundTypeList.find(
              item => item.dictLabelValue == form.inboundType
            )?.dictLabelName
          " 
          disabled
         />
      </el-form-item>
      <el-form-item label="生产任务单号" prop="applyCode" label-width="95px">
        <el-input v-model="form.applyCode" placeholder="" />
      </el-form-item>
      <el-form-item label="入库仓库" prop="warehouseName">
        <el-input v-model="form.warehouseName" placeholder="" />
      </el-form-item>
      <el-form-item label="创建人" prop="createName">
        <el-input v-model="form.createName" placeholder="" />
      </el-form-item>
      <el-form-item label="备注" prop="memo" label-width="95px">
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
