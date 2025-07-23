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

const { createNotification } = useMessage();
const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
defineProps({
  preWarehouseCode: {
    type: String,
    default: ""
  },
  rows: {
    type: Number,
    default: 0
  }
});
const emits = defineEmits(["update:preWarehouseCode", "getTableList"]);
const form = ref({
  inboundType: "", // 入库类型
  purchaseOrderCode: "", // 采购单号
  supplierCode: "", // 供应商
  supplierName: "", // 供应商名称
  warehouseCode: "", // 目标仓库
  createName: "", // 创建人
  memo: "" // 备注
});

const formRef = ref(null);

const rules = ref({
  warehouseCode: [
    { required: true, message: "请选择目标仓库", trigger: "blur" }
  ]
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
  getPurchaseOrderList({ arrivalStatusList: [0] }).then((rsp: any) => {
    purchaseOrderCodeList.value = rsp.data?.orderCodes || [];
  });
});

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

// 仓库改变触发
const handleWarehouseChange = (warehouseCode: string) => {
  emits("update:preWarehouseCode", warehouseCode);
  emits("getTableList");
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
      <p class="text-[16px] font-bold">采购入库信息管理</p>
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
      <el-form-item label="入库类型" prop="inboundType">
        <el-input
          v-model="form.inboundType"
          disabled
          placeholder="系统自动带入"
        />
      </el-form-item>
      <el-form-item label="采购单号" prop="purchaseOrderCode">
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
      <el-form-item label="目标仓库" prop="warehouseCode">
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
      <el-form-item label="创建人" prop="createName">
        <el-input
          v-model="form.createName"
          disabled
          placeholder="系统自动带入"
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
