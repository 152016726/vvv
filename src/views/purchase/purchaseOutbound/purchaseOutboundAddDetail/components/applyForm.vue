<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useRoute } from "vue-router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useMessage } from "@/hooks/useMessage";
import { getDictList } from "@/api/dict";
import {
  getPurchaseInboundWarehouseList,
  getPurchaseOrderList
} from "@/api/purchase";
import { purchasExchangeType, purchasReturnType } from "@/utils/staticData";

const { createNotification } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
defineProps({
  boundType: {
    type: [String, Number],
    default: ""
  }
});
const emits = defineEmits(["getTableList", "update:boundType"]);
const form = ref({
  outboundType: purchasExchangeType, // 入库类型
  purchaseOrderCode: "", // 采购单号
  supplierCode: "", // 供应商
  supplierName: "", // 供应商名称
  warehouseCode: "", // 目标仓库
  createName: "", // 创建人
  memo: "" // 备注
});
const boundTypeList = ref([
  {
    dictLabelName: "退供出库(退货)",
    dictLabelValue: purchasReturnType
  },
  {
    dictLabelName: "退供出库(换货)",
    dictLabelValue: purchasExchangeType
  }
]);

const formRef = ref(null);
const validatePurchaseOrderCode = (rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error("请选择采购单号"));
  } else {
    callback();
  }
};
const rules = ref({
  purchaseOrderCode: [{ validator: validatePurchaseOrderCode, trigger: "blur" }]
});
const stockTypeList = ref([]);
const warehouseList = ref([]);
const purchaseOrderCodeList = ref([]); // 采购单号列表

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

onMounted(() => {
  getDictList({ dictCode: "STOCK_TYPE" }).then(res => {
    stockTypeList.value = res.data || [];
  });
  getPurchaseOrderList({ arrivalStatusList: [0, 1, 2] }).then((rsp: any) => {
    purchaseOrderCodeList.value = rsp.data?.orderCodes || [];
  });
});

const handleOutboundTypeChange = (value: string | number) => {
  emits("update:boundType", value);
};

/**
 * 采购单号选择获取仓库列表
 * @param orderCode 采购单号
 */
const handlePurchaseOrderChange = (orderCode: string) => {
  getPurchaseInboundWarehouseList({ orderCode }).then((rsp: any) => {
    warehouseList.value = rsp.data?.warehouseList || [];
    if (warehouseList.value.length >= 1) {
      form.value.warehouseCode = warehouseList.value[0].warehouseCode;
      emits("getTableList");
      if (warehouseList.value.length > 1) {
        createNotification({
          message: "该采购订单物料由多个入库仓库",
          type: "warning"
        });
      }
      Object.assign(form.value, rsp.data || {});
    } else {
      createNotification({
        message: "采购订单未发货，请先选择订单目标仓库。",
        type: "error"
      });
      form.value.purchaseOrderCode = "";
      emits("getTableList", true);
    }
  });
};

defineExpose({
  getForm: () => {
    return form.value;
  },
  validateForm: () => {
    return new Promise((resolve, reject) => {
      formRef.value.validate((valid: any) => {
        if (valid) {
          resolve(true);
        } else {
          reject(false);
        }
      });
    });
  }
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">退供出库信息管理</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" />&nbsp;返回</el-button
      >
    </div>
    <el-form
      ref="formRef"
      class="mb-[-16px]"
      :model="form"
      inline
      :rules="rules"
    >
      <el-form-item label="退货类型" prop="outboundType">
        <el-select
          v-model="form.outboundType"
          placeholder="请选择"
          clearable
          @change="handleOutboundTypeChange"
        >
          <el-option
            v-for="item in boundTypeList"
            :key="item.dictLabelValue"
            :label="item.dictLabelName"
            :value="item.dictLabelValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采购订单号" prop="purchaseOrderCode">
        <el-select
          v-model="form.purchaseOrderCode"
          filterable
          placeholder="请选择"
          clearable
          @change="handlePurchaseOrderChange"
        >
          <el-option
            v-for="item in purchaseOrderCodeList"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="供应商" prop="supplierName">
        <el-input
          v-model="form.supplierName"
          disabled
          placeholder="系统自动带入"
        />
      </el-form-item>
      <el-form-item label="备注" prop="memo" label-width="65">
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
