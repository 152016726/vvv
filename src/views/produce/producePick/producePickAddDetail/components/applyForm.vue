<script setup lang="ts">
import { onMounted, ref } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { getProduceTaskQueryPageList } from "@/api/produceTask";
import { getProduceApplyAvailableItems } from "@/api/produceApply";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const emits = defineEmits(["setTableData"]);

const form = ref({
  taskCode: "", // 生产任务编号
  planCode: "", // 生产计划编号
  memo: "" // 备注
});
const formRef = ref();
// 生产任务单号列表
const taskCodeLoading = ref(false);
const taskCodeOptions = ref<any[]>([]);

const rules = ref({});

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

/**
 * 远程搜索任务单号
 * @param query 关键词
 */
const remoteTaskCodeMethod = async (query: string) => {
  if (query) {
    taskCodeLoading.value = true;
    let res = await getProduceTaskQueryPageList<any>({
      pageIndex: 1,
      pageSize: 10,
      status: 2,
      taskCode: query
    });
    let taskCodeList = res.data.records.map((item: any) => ({
      value: item.taskCode,
      label: item.planCode
    }));
    taskCodeOptions.value = taskCodeList.filter((item: any) => {
      return item.value.includes(query.toUpperCase());
    });
    taskCodeLoading.value = false;
  } else {
    taskCodeOptions.value = [];
  }
};

/**
 * 任务单号切换
 * @param val
 */
const taskCodeChangeHandle = (val: any) => {
  if (!val) {
    emits("setTableData", []);
    return;
  }
  //查询计划单号
  let option = taskCodeOptions.value.find(
    item => (form.value.planCode = item.label)
  );
  form.value.planCode = option.label;

  getProduceApplyAvailableItems({ code: val }).then(res => {
    emits(
      "setTableData",
      res.data.map((item: any) => ({
        ...item,
        allocationList: [
          {
            warehouseCode: null,
            instockNum: null,
            num: null
          }
        ]
      }))
    );
  });
};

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
      <el-button @click="goBack">
        <svg-icon name="rollback" size="16" />
        返回
      </el-button>
    </div>
    <el-form
      ref="formRef"
      class="pr-[30px] mb-[-16px]"
      :model="form"
      inline
      :rules="rules"
    >
      <el-form-item label="生产任务单号" prop="taskCode">
        <el-select
          v-model="form.taskCode"
          filterable
          placeholder="请输入关键字查询"
          clearable
          remote
          :loading="taskCodeLoading"
          :remote-method="remoteTaskCodeMethod"
          @change="taskCodeChangeHandle"
        >
          <el-option
            v-for="item in taskCodeOptions"
            :key="item.value"
            :label="item.value"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="memo">
        <el-input
          v-model="form.memo"
          type="textarea"
          placeholder="请输入内容"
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
