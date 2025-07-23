<script lang="ts" setup>
import { watch, ref } from "vue";
import { useVModel } from "@vueuse/core";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { setStocktakingOrderDetail } from "@/api/stocktakingPlan";

const useSystemStore = useSystemStoreWithOut();
const { warehouseList } = storeToRefs(useSystemStore);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  isDisabled: {
    type: Boolean,
    default: false
  },
  planTypeList: {
    type: Array,
    default: () => []
  },
  id: {
    type: [String, Number],
    default: ""
  }
});

const emits = defineEmits(["update:visible"]);

const form = ref({
  planCode: "", // 计划单号
  planType: "", // 计划类型
  beginTime: "", // 计划开始时间
  endTime: "", // 计划结束时间
  planExecuteBeginTime: "", // 计划执行开始时间
  planExecuteEndTime: "", // 计划执行结束时间
  warehouseCodes: [], // 仓库范围
  memo: "" // 备注
});
const isShow = useVModel(props, "visible", emits);
const formRef = ref();
const rules = ref({
  planType: [{ required: true, message: "请选择计划类型", trigger: "blur" }],
  beginTime: [
    { required: true, message: "请选择计划开始时间", trigger: "blur" }
  ],
  endTime: [{ required: true, message: "请选择计划结束时间", trigger: "blur" }],
  planExecuteBeginTime: [
    { required: true, message: "缺少计划开始时间", trigger: "blur" }
  ],
  planExecuteEndTime: [
    { required: true, message: "缺少计划结束时间", trigger: "blur" }
  ],
  warehouseCodes: [
    { required: true, message: "请选择仓库范围", trigger: "blur" }
  ],
  memo: [{ required: true, message: "请输入备注", trigger: "blur" }]
});

watch(isShow, newVal => {
  if (newVal) {
    getDetail();
  }
});

const getDetail = () => {
  setStocktakingOrderDetail({ id: props.id }).then(rsp => {
    form.value = rsp.data || {};
  });
};

const handleSave = () => {
  if (props.isDisabled) {
    isShow.value = false;
  } else {
    formRef.value.validate((valid: boolean) => {
      if (valid) {
        isShow.value = false;
      }
    });
  }
};

const handleCancel = () => {
  isShow.value = false;
};

const disabledEndTimeDate = (date: Date) => {
  return !!form.value.beginTime
    ? date.getTime() < new Date(form.value.beginTime).getTime()
    : false;
};

const disabledBeginTimeDate = (date: Date) => {
  return !!form.value.endTime
    ? date.getTime() > new Date(form.value.endTime).getTime()
    : false;
};
</script>
<template>
  <div>
    <el-dialog
      v-model="isShow"
      :title="props.isDisabled ? '盘点计划详情' : '修改盘点计划'"
      width="794px"
    >
      <el-form
        ref="formRef"
        class="form pt-[24px] pl-[16px] pr-[16px]"
        :model="form"
        :disabled="props.isDisabled"
        inline
        label-width="105px"
        :rules="rules"
      >
        <div class="flex flex-row justify-between w-full">
          <el-form-item label="计划单号" prop="planCode">
            <el-input
              v-model="form.planCode"
              disabled
              placeholder="系统自动带入"
            />
          </el-form-item>
          <el-form-item
            label="计划类型"
            prop="planType"
            class="margin-none"
            required
          >
            <el-select v-model="form.planType" placeholder="请选择">
              <el-option
                v-for="item in props.planTypeList"
                :key="item.dictLabelValue"
                :label="item.dictLabelName"
                :value="item.dictLabelValue"
              />
            </el-select>
          </el-form-item>
        </div>
        <div class="flex flex-row justify-between w-full">
          <el-form-item label="计划开始时间" prop="beginTime">
            <el-date-picker
              v-model="form.beginTime"
              type="date"
              placeholder="请选择"
              value-format="YYYY-MM-DD"
              :disabled-date="disabledBeginTimeDate"
            />
          </el-form-item>
          <el-form-item label="计划结束时间" prop="endTime" class="margin-none">
            <el-date-picker
              v-model="form.endTime"
              type="date"
              placeholder="请选择"
              value-format="YYYY-MM-DD"
              :disabled-date="disabledEndTimeDate"
            />
          </el-form-item>
        </div>
        <div class="flex flex-row justify-between w-full">
          <el-form-item label="计划执行开始" prop="planExecuteBeginTime">
            <el-date-picker
              v-model="form.planExecuteBeginTime"
              type="date"
              disabled
              placeholder=""
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item
            label="计划执行结束"
            prop="planExecuteEndTime"
            class="margin-none"
          >
            <el-date-picker
              v-model="form.planExecuteEndTime"
              type="date"
              disabled
              placeholder=""
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </div>
        <div>
          <el-form-item label="仓库范围" prop="warehouseCodes">
            <el-select
              v-model="form.warehouseCodes"
              class="special-select"
              placeholder="请选择"
              :max-collapse-tags="2"
              multiple
              clearable
              collapse-tags
              collapse-tags-tooltip
            >
              <el-option
                v-for="item in warehouseList"
                :key="item.warehouseCode"
                :label="item.warehouseName"
                :value="item.warehouseCode"
              />
            </el-select>
          </el-form-item>
        </div>
        <div>
          <el-form-item label="备注" prop="memo">
            <el-input
              v-model="form.memo"
              type="textarea"
              maxlength="50"
              placeholder="请输入内容"
            />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <div class="flex flex-row justify-end pt-[24px] pr-[16px] pl-[16px]">
          <el-button type="primary" @click="handleSave">{{
            props.isDisabled ? "确定" : "提交"
          }}</el-button>
          <el-button @click="handleCancel">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<style lang="scss" scoped>
.form {
  .margin-none {
    margin-right: 0;
  }
  :deep(.el-input) {
    --el-input-width: 240px !important;
  }
  :deep(.el-select) {
    --el-select-width: 240px !important;
  }
  .special-select {
    --el-select-width: 320px !important;
  }
  :deep(.el-textarea) {
    width: 320px;
  }
}
</style>
