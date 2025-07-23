<script setup lang="ts">
import { ref, watch } from "vue";
import { useVModel } from "@vueuse/core";
import { useMessage } from "@/hooks/useMessage";
import { getSupplierDetail } from "@/api/supplier";

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  id: {
    type: [String, Number],
    default: ""
  }
});
const emits = defineEmits(["visible", "update:visible"]);
const isShow = useVModel(props, "visible", emits);

const form = ref({
  provinceName: "", // 供应商省份名称
  cityName: "", // 供应商城市名称
  areaName: "", // 供应商地区名称
  supplierCode: "", // 供应商编码
  supplierName: "", // 供应商名称
  supplierAbbr: "", // 供应商简称
  supplierType: "", // 供应商类型
  leaderUserId: "", // 负责人ID
  leaderUserName: "", // 负责人名称
  provinceCode: "", // 供应商省份Code
  cityCode: "", // 供应商城市Code
  areaCode: "", // 供应商地区Code
  address: "", // 供应商地址
  contactsName: "", // 供应商联系人
  contactsMobile: null, // 供应商联系人手机号
  status: "", // 是否合作,1是2否
  bankCode: "", // 开户银行 【查询专用】
  branchName: "", // 开户支行 【查询专用】
  branchCode: "", // 开户支行编号
  accountNo: "", // 银行账户
  accountName: "", // 账户名
  invoiceType: "", // 开票类型：1 增值税专票，2 普通发票，3 专业发票
  taxNo: "", // 税号
  taxRate: null // 税率
});

watch(isShow, val => {
  if (val && props.id) {
    getSupplierDetail({ id: props.id }).then(res => {
      if (res.code === 0) {
        form.value = (res.data as any) || {};
        form.value.taxRate = form.value.taxRate * 100;
      }
    });
  }
});

const handleClose = () => {
  isShow.value = false;
};
</script>

<template>
  <el-dialog
    v-model="isShow"
    title="供应商档案详情"
    width="766px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <div class="pt-[24px] pl-[8px] pr-[4px]">
      <el-descriptions title="基本信息" :column="2" :label-width="85">
        <el-descriptions-item label="供应商编码：" label-align="right">
          {{ form.supplierCode }}
        </el-descriptions-item>
        <el-descriptions-item label="供应商名称：" label-align="right">
          {{ form.supplierName }}
        </el-descriptions-item>
        <el-descriptions-item label="供应商简称：" label-align="right">
          {{ form.supplierAbbr }}
        </el-descriptions-item>
        <el-descriptions-item label="主体类型：" label-align="right">
          {{
            form.supplierType == 1
              ? "法人"
              : form.supplierType == 2
                ? "个体户"
                : form.supplierType == 3
                  ? "个人"
                  : ""
          }}
        </el-descriptions-item>
        <el-descriptions-item label="负责人：" label-align="right">
          {{ form.leaderUserName }}
        </el-descriptions-item>
        <el-descriptions-item label="是否合作：" label-align="right">
          {{ form.status === 1 ? "是" : "否" }}
        </el-descriptions-item>
        <el-descriptions-item label="联系人：" label-align="right">
          {{ form.contactsName }}
        </el-descriptions-item>
        <el-descriptions-item label="联系方式：" label-align="right">
          {{ form.contactsMobile }}
        </el-descriptions-item>
        <el-descriptions-item label="联系地址：" label-align="right">
          {{ form.provinceName + form.cityName + form.areaName + form.address }}
        </el-descriptions-item>
      </el-descriptions>
      <el-descriptions title="银行信息" :column="2" :label-width="80">
        <el-descriptions-item label="账号名：" label-align="right">
          {{ form.accountName }}
        </el-descriptions-item>
        <el-descriptions-item label="银行账号：" label-align="right">
          {{ form.accountNo }}
        </el-descriptions-item>
        <el-descriptions-item label="开户银行：" label-align="right">
          {{ form.bankName }}
        </el-descriptions-item>
        <el-descriptions-item label="开户支行：" label-align="right">
          {{ form.branchName }}
        </el-descriptions-item>
      </el-descriptions>
      <el-descriptions class="invoiceType" title="税务信息" :column="2"  :label-width="80">
        <el-descriptions-item label="开票类型：" label-align="right">
          {{
            form.invoiceType == 1
              ? "增值税专票"
              : form.invoiceType == 2
                ? "普通发票"
                : form.invoiceType == 3
                  ? "专业发票"
                  : ""
          }}
        </el-descriptions-item>
        <el-descriptions-item label="税率：" label-align="right">
          {{ form.taxRate }}
        </el-descriptions-item>
        <el-descriptions-item label="税号：" label-align="right">
          {{ form.taxNo }}
        </el-descriptions-item>
      </el-descriptions>
    </div>
    <template #footer>
      <div class="flex flex-row justify-end">
        <el-button type="primary" @click="() => handleClose()">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
::v-deep(.el-descriptions__body) {
  margin-right: 12px;
  margin-left: 12px;
}
.el-descriptions {
  margin-bottom: 4px;
}
::v-deep(.el-descriptions__label) {
  color: rgba(0, 0, 0, 0.6);
  margin-right: 0;
  text-align: right;
}
::v-deep(.el-descriptions__content) {
  color: rgba(0, 0, 0, 0.9);
}
::v-deep(.el-descriptions__cell) {
  width: 50%;
  display: inline-flex;
  align-items: center;
}
</style>
