<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useVModel } from "@vueuse/core";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { setStocktakingOrderAdd } from "@/api/stocktakingPlan";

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
  }
});

const emits = defineEmits(["update:visible"]);

const form = ref({
  planCode: "", // 计划单号
  warehouseCodes: [], // 仓库范围
  memo: "", // 备注
  planType: "", // 计划类型
  beginTime: "", // 计划开始时间
  endTime: "" // 计划结束时间
});
const isShow = useVModel(props, "visible", emits);
const formRef = ref();
const rules = ref({
  planType: [{ required: true, message: "请选择计划类型", trigger: "blur" }],
  beginTime: [
    { required: true, message: "请选择计划开始时间", trigger: "blur" }
  ],
  endTime: [{ required: true, message: "请选择计划结束时间", trigger: "blur" }],
  warehouseCodes: [
    { required: true, message: "请选择仓库范围", trigger: "blur" }
  ],
  memo: [{ required: true, message: "请输入备注", trigger: "blur" }]
});

const handleSave = () => {
  formRef.value.validate(valid => {
    if (valid) {
      setStocktakingOrderAdd(form.value).then(rsp => {
        isShow.value = false;
        formRef.value.resetFields();
      });
    }
  });
};

const handleCancel = () => {
  isShow.value = false;
  formRef.value.resetFields();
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
              placeholder="提交后系统自动生成"
            />
          </el-form-item>
          <el-form-item label="计划类型" prop="planType" class="margin-none">
            <el-select v-model="form.planType" placeholder="请选择" clearable>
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
          <el-form-item label="计划结束时间" class="margin-none" prop="endTime">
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
          <el-form-item label="仓库范围" prop="warehouseCodes">
            <el-select
              v-model="form.warehouseCodes"
              class="special-select"
              placeholder="请选择"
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
          <el-form-item label="备注" prop="memo" class="margin-none">
            <el-input
              v-model="form.memo"
              type="textarea"
              maxlength="50"
              placeholder="请输入内容"
              :disabled-date="date => date < new Date()"
            />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <div class="flex flex-row justify-end pt-[24px] pr-[16px] pl-[16px]">
          <el-button type="primary" @click="handleSave">提交</el-button>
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
  :deep(.el-textarea) {
    width: 240px;
  }
  :deep(.el-date-editor) {
    --el-date-editor-width: 240px !important;
  }
}
</style>
