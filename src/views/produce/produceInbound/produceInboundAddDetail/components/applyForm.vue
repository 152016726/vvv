<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { getProduceTaskQueryPageList } from "@/api/produceTask";
import { getProduceInboundApplyAvailableRefundItems } from "@/api/produceInbound";

const systemStore = useSystemStoreWithOut();
const { warehouseList } = storeToRefs(systemStore);
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const props = defineProps({
  rows: {
    type: Number,
    default: 0
  },
  preWarehouseCode: {
    type: [String, Number],
    default: ""
  }
});
const emits = defineEmits(["setTableData", "update:preWarehouseCode"]);

const form = ref({
  inboundType: "", // 入库类型
  warehouseCode: "", // 入库仓库名称
  memo: "", // 备注
  taskCode: "" // 生产任务单号
});
const formRef = ref();
const taskCodeList = ref([]);

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

// 任务单号搜索具体方法
const getTaskCodeList = () => {
  getProduceTaskQueryPageList({
    current: 1,
    size: 10000,
    status: 1
  }).then(res => {
    taskCodeList.value = res.data?.records || [];
  });
};

// 任务单号选择
const handleTaskCodeChange = (value: string) => {
  getProduceInboundApplyAvailableRefundItems({
    code: value
  }).then(res => {
    emits(
      "setTableData",
      (res.data || []).map(item => {
        return {
          ...item,
          num: null
        };
      })
    );
  });
};

/**
 * 设置表单
 * @param opt 表单对象
 */
const setForm = (opt: any) => {
  form.value = Object.assign({}, form.value, opt);
};

onMounted(() => {
  getTaskCodeList();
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
      <p class="text-[16px] font-bold">领料申请信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" /> 返回</el-button
      >
    </div>
    <el-form
      ref="formRef"
      class="pr-[30px] mb-[-16px]"
      :model="form"
      inline
      label-width="67px"
    >
      <el-form-item label="入库类型" disabled prop="inboundType">
        <el-input v-model="form.inboundType" disabled placeholder="" />
      </el-form-item>
      <el-form-item label="生产任务单号" prop="taskCode" label-width="95px">
        <el-select
          v-model="form.taskCode"
          filterable
          placeholder="请输入"
          clearable
          @change="handleTaskCodeChange"
        >
          <el-option
            v-for="item in taskCodeList"
            :key="item.taskCode"
            :label="item.taskCode"
            :value="item.taskCode"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="入库仓库" prop="warehouseCode">
        <el-select
          v-model="form.warehouseCode"
          filterable
          placeholder="请输入"
          clearable
        >
          <el-option
            v-for="item in warehouseList"
            :key="item.warehouseCode"
            :label="item.warehouseName"
            :value="item.warehouseCode"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="memo">
        <el-input
          v-model="form.memo"
          placeholder="请输入"
          type="textarea"
          maxlength="500"
        />
      </el-form-item>
    </el-form>
  </div>
</template>
<style scoped lang="scss">
.applyForm {
  // overflow: hidden;
}
</style>
