<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import {
  getProduceOutboundApplyOrderDeliverQueryList,
  getProduceOutboundApplyOrderMaterials
} from "@/api/produceOutboundApplyOrder";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const props = defineProps({
  rows: {
    type: Number,
    default: 0
  },
  deliverCode: {
    type: [String, Number],
    default: ""
  }
});
const emits = defineEmits(["setTableData", "update:deliverCode"]);

const form = ref({
  deliverCode: "", // 交付订单编号
  customerCode: "", // 客户名称Code
  customerName: "", // 客户名称
  memo: "" // 备注
});
const formRef = ref();
const deliverCodeList = ref([]);

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

// 任务单号搜索具体方法
const getTaskCodeList = () => {
  getProduceOutboundApplyOrderDeliverQueryList().then(res => {
    deliverCodeList.value = res.data || [];
  });
};

// 任务单号选择
const handleTaskCodeChange = (value: string) => {
  emits("update:deliverCode", value);
  const result = deliverCodeList.value.find(val => val.deliverCode === value);
  form.value.customerCode = result.customerCode;
  form.value.customerName = result.customerName;
  getProduceOutboundApplyOrderMaterials({
    code: value
  }).then(res => {
    emits("setTableData", loopData(res.data || [], false));
  });
};

/**
 * 将数据中的每一项的demandNum赋值为num,将null赋值为0
 * @param list 被初始化的的数组
 */
const loopData = (list: any, disabled: boolean) => {
  if (list?.length > 0) {
    return list.map(item => {
      const isDisabled =
        disabled ||
        (!!item.children &&
          item.children.some(val => val.outboundQuantity > 0));
      const result = Object.assign({}, item, {
        demandNum: item.num,
        num: null,
        disabled: isDisabled,
        isForbid: isDisabled
      });
      if (result.children) {
        result.children = loopData(
          item.children,
          disabled || item.outboundQuantity > 0
        );
      }
      return result;
    });
  }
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
      <p class="text-[16px] font-bold">出库信息</p>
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
      <el-form-item label="交付订单编号" prop="deliverCode" label-width="95px">
        <el-select
          v-model="form.deliverCode"
          filterable
          placeholder="请输入"
          clearable
          @change="handleTaskCodeChange"
        >
          <el-option
            v-for="item in deliverCodeList"
            :key="item.deliverCode"
            :label="item.deliverCode"
            :value="item.deliverCode"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="客户名称" prop="customerName">
        <el-input v-model="form.customerName" disabled placeholder="请输入" />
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
  overflow: hidden;
}
</style>
