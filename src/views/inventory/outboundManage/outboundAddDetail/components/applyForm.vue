<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { getDictList } from "@/api/dict";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { outboundTypeNeedRelateOrderCodeList } from "@/utils/staticData";
import { getRelateOrderDetail } from "@/api/relateOrder";
import { useMessage } from "@/hooks/useMessage";

const systemStore = useSystemStoreWithOut();
const { warehouseList } = storeToRefs(systemStore);
const { createConfirm } = useMessage();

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
  outboundType: "", // 出库类型
  relateOrderCode: "", // 单据编号
  warehouseCode: "", // 入库仓库名称
  memo: "", // 备注
  outboundCode: "" // 出库单编号
});
const outboundTypeList = ref([]);
const formRef = ref();

const rules = ref({
  outboundType: [
    { required: true, message: "请选择出库类型", trigger: "change" }
  ],
  relateOrderCode: [
    {
      required: false,
      validator: (rule, value, callback) => {
        if (
          outboundTypeNeedRelateOrderCodeList.includes(
            form.value.outboundType
          ) &&
          !value
        ) {
          callback(new Error("关联单据号不允许为空"));
        } else {
          callback();
        }
      },
      message: "关联单据号不允许为空",
      trigger: "blur"
    }
  ],
  warehouseCode: [
    { required: true, message: "请选择出库仓库名称", trigger: "change" }
  ]
});

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

// 从关联单据导入物料
const linkOrderMaterial = () => {
  if (props.rows) {
    createConfirm({
      message: "请确认是否重新导入物料覆盖现有物料明细列表中的内容？"
    }).then(() => {
      getMaterialLinkOrder();
    });
  } else {
    getMaterialLinkOrder();
  }
};

const getMaterialLinkOrder = () => {
  getRelateOrderDetail({
    relateOrderCode: form.value.relateOrderCode,
    boundType: form.value.outboundType,
    warehouseCode: form.value.warehouseCode
  }).then((res: any) => {
    emits(
      "setTableData",
      res.data.map(val => {
        return {
          ...val,
          num: 0,
          overReceiveNum: 0,
          overReceiveWarehouseCode: ""
        };
      })
    );
  });
};

const resetForm = () => {
  form.value = {
    outboundType: "", // 出库类型
    relateOrderCode: "", // 单据编号
    warehouseCode: "", // 入库仓库名称
    memo: "", // 备注
    outboundCode: "" // 出库单编号
  };
};

/**
 * 设置表单
 * @param opt 表单对象
 */
const setForm = (opt: any) => {
  form.value = Object.assign({}, form.value, opt);
};

const getOutboundTypeList = () => {
  getDictList({ dictCode: "OUTBOUND_TYPE_M" }).then((res: any) => {
    outboundTypeList.value = res.data || [];
  });
};

/**
 * 表单验证
 */
const validateForm = (callback: () => void) => {
  formRef.value.validate(valid => {
    if (valid) {
      callback && callback();
    }
  });
};

const handleWarehouseChange = (val: string | number) => {
  if (props.rows && !!props.preWarehouseCode) {
    createConfirm({
      message: "更换仓库后，将清空现有物料明细列表中的内容，是否继续？",
      center: false
    })
      .then(() => {
        emits("update:preWarehouseCode", val);
      })
      .catch(() => {
        form.value.warehouseCode = props.preWarehouseCode;
      });
  } else {
    emits("update:preWarehouseCode", val);
  }
};

onMounted(() => {
  getOutboundTypeList();
});

defineExpose({
  getForm: () => {
    return form.value;
  },
  resetForm,
  setForm,
  validateForm
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">出库管理信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" /> 返回</el-button
      >
    </div>
    <el-form
      ref="formRef"
      class="pr-[30px] mb-[-16px]"
      :model="form"
      inline
      :rules="rules"
    >
      <div>
        <el-form-item label="出库类型" prop="outboundType">
          <el-select
            v-model="form.outboundType"
            filterable
            placeholder="请输入"
            clearable
          >
            <el-option
              v-for="item in outboundTypeList"
              :key="item.dictLabelValue"
              :label="item.dictLabelName"
              :value="item.dictLabelValue"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="关联单据编号" prop="relateOrderCode">
          <el-input
            v-model="form.relateOrderCode"
            class="mr-[8px]"
            placeholder="请输入内容"
          />
          <el-button
            v-if="form.relateOrderCode"
            type="primary"
            link
            @click="linkOrderMaterial"
            >从关联单据导入物料</el-button
          >
        </el-form-item>
      </div>
      <el-form-item label="出库仓库名称" prop="warehouseCode">
        <!-- 入库仓库名称列表未提供 -->
        <el-select
          v-model="form.warehouseCode"
          filterable
          placeholder="请输入"
          clearable
          @change="handleWarehouseChange"
        >
          <el-option
            v-for="(item, index) in warehouseList"
            :key="index"
            :value="item.warehouseCode"
            :label="item.warehouseName"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="出库单编号">
        <el-input
          v-model="form.outboundCode"
          disabled
          placeholder="请输入内容"
        />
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
