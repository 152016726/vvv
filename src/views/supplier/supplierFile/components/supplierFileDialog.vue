<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import { useVModel } from "@vueuse/core";
import { useMessage } from "@/hooks/useMessage";
import {
  setSupplierAdd,
  getSupplierDetail,
  setSupplierUpdate
} from "@/api/supplier";
import AddressCascader from "@/components/AddressCascader";
import ChargerSelect from "@/components/ChargerSelect";
import percentSvg from "@/assets/svg/percent.svg";
import { identityPhone } from "@/utils/tools/validate";
import { getListBank, getListBankBranch } from "@/api/bank";

const { createNotification } = useMessage();

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  id: {
    type: [String, Number],
    default: ""
  },
  isAdd: {
    type: Boolean,
    default: false
  },
  isEdit: {
    type: Boolean,
    default: false
  },
});
const emits = defineEmits(["visible", "update:visible", "submit"]);
const isShow = useVModel(props, "visible", emits);
let debounceNum = 0; // 防止上一个接口请求过慢覆写下一个接口返回的情况

const form = ref({
  supplierCode: "",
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

const formRef = ref(null);

const validateAddress = (rule, value, callback) => {
  if (!form.value.provinceCode) {
    callback(new Error("请选择省"));
  } else if (!form.value.cityCode) {
    callback(new Error("请选择市"));
  } else if (!form.value.areaCode) {
    callback(new Error("请选择区"));
  } else if (!form.value.address) {
    callback(new Error("请输入详细地址"));
  } else {
    callback();
  }
};

const validatePhone = (rule, value, callback) => {
  if (!identityPhone(value)) {
    callback(new Error("请输入正确的手机号"));
  } else {
    callback();
  }
};

const rules = ref({
  supplierName: [
    {
      required: true,
      message: "请输入供应商名称",
      trigger: "blur"
    }
  ],
  leaderUserId: [
    { required: true, message: "请输入负责人", trigger: "change" }
  ],
  status: [{ required: true, message: "请选择是否合作", trigger: "blur" }],
  contactsName: [{ required: true, message: "请输入联系人", trigger: "blur" }],
  accountNo: [{ required: true, message: "请输入银行账号", trigger: "blur" }],
  accountName: [{ required: true, message: "请输入账号名", trigger: "blur" }],
  contactsMobile: [{ validator: validatePhone, trigger: "blur" }],
  invoiceType: [{ required: true, message: "请输入开票类型", trigger: "blur" }],
  taxNo: [{ required: true, message: "请输入账号名", trigger: "blur" }],
  taxRate: [{ required: true, message: "请输入开票类型", trigger: "blur" }],
  address: [
    {
      required: true,
      validator: validateAddress,
      trigger: "change"
    }
  ]
});

const bankList = ref([]);
const branchList = ref([]);
const loading = ref(false);

watch(isShow, val => {
  if (val && props.id) {
    getSupplierDetail({ id: props.id }).then(res => {
      if (res.code === 0) {
        form.value = (res.data as any) || {};
        form.value.taxRate = form.value.taxRate * 100;
        if (props.isEdit) {
          // 编辑时，根据银行编码和支行名称查询支行列表方便回显
          getListBankBranch({
            bankCode: form.value.bankCode,
            branchName: form.value.branchName
          }).then(res => {
            branchList.value = res.data;
          });
        }
      }
    });
  }
});

onMounted(() => {
  getListBank().then(res => {
    bankList.value = res.data;
  });
});

// 提交
const handleSubmit = () => {
  formRef.value.validate(valid => {
    if (valid) {
      if (props.isEdit) {
        setSupplierUpdate(
          Object.assign({}, form.value, { taxRate: form.value.taxRate / 100 })
        ).then(res => {
          createNotification({
            type: "success",
            message: res.msg
          });
          isShow.value = false;
          emits("submit");
        });
      } else {
        setSupplierAdd(
          Object.assign({}, form.value, {
            taxRate: form.value.taxRate / 100,
            contactsMobile: Number(form.value.contactsMobile)
          })
        ).then(res => {
          createNotification({
            type: "success",
            message: res.msg
          });
          isShow.value = false;
          emits("submit");
        });
      }
    }
  });
};

// 开户支行搜索
const remoteMethod = (query: string) => {
  debounceNum++;
  requestRemoteBranch(query, debounceNum);
};

// 开户支行搜索具体方法
const requestRemoteBranch = (query: string, num: number) => {
  if (query !== "") {
    loading.value = true;
    getListBankBranch({ bankCode: form.value.bankCode, branchName: query })
      .then(res => {
        if (num !== debounceNum) return;
        branchList.value = res.data;
      })
      .finally(() => {
        loading.value = false;
      });
  }
};

const handleClose = () => {
  isShow.value = false;
};
</script>

<template>
  <el-dialog
    v-model="isShow"
    :title="!id ? '新增供应商档案' : '编辑供应商档案'"
    width="766px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <div class="pt-[24px] pl-[8px] pr-[4px]">
      <el-form
        ref="formRef"
        :model="form"
        label-width="92px"
        inline
        :rules="rules"
      >
        <section class="form-container mb-[8px]">
          <div class="font-bold text-14px/[22px] mb-[16px]">基本信息</div>
          <el-form-item label="供应商编码" prop="supplierCode">
            <el-input
              v-model="form.supplierCode"
              disabled
              placeholder="系统自动生成"
            />
          </el-form-item>
          <el-form-item label="供应商名称" prop="supplierName">
            <el-input v-model="form.supplierName" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="供应商简称" prop="supplierAbbr">
            <el-input v-model="form.supplierAbbr" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="主体类型" prop="supplierType">
            <el-select v-model="form.supplierType" placeholder="请输入" clearable>
              <el-option :value="1" label="法人" />
              <el-option :value="2" label="个体户" />
              <el-option :value="3" label="个人" />
            </el-select>
          </el-form-item>
          <el-form-item label="负责人" prop="leaderUserId">
            <ChargerSelect
              v-model:value="form.leaderUserId"
              class="chargerSelect"
            />
          </el-form-item>
          <el-form-item label="是否合作" prop="status">
            <el-select v-model="form.status" placeholder="请选择" clearable>
              <el-option :value="1" label="是" />
              <el-option :value="2" label="否" />
            </el-select>
          </el-form-item>
          <el-form-item label="联系人" prop="contactsName">
            <el-input v-model="form.contactsName" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="联系方式" prop="contactsMobile">
            <el-input
              v-model="form.contactsMobile"
              type="number"
              placeholder="请输入"
            />
          </el-form-item>
          <el-form-item
            class="mr-[0px] width-[100%] pr-[12px] address-item"
            label="联系地址"
            prop="address"
          >
            <AddressCascader
              v-model:provinceCode="form.provinceCode"
              v-model:cityCode="form.cityCode"
              v-model:areaCode="form.areaCode"
              v-model:address="form.address"
            />
          </el-form-item>
        </section>
        <section class="mb-[8px]">
          <div class="font-bold text-14px/[22px] mb-[16px]">银行信息</div>
          <el-form-item label="账号名" prop="accountName">
            <el-input v-model="form.accountName" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="银行账号" prop="accountNo">
            <el-input v-model="form.accountNo" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="开户银行" prop="bankCode">
            <el-select v-model="form.bankCode" placeholder="请输入" clearable>
              <el-option
                v-for="(item, index) in bankList"
                :key="index"
                :label="item.bankName"
                :value="item.bankCode"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="开户支行" prop="branchCode">
            <el-select
              v-model="form.branchCode"
              placeholder="请输入"
              filterable
              remote
              clearable
              :remote-method="remoteMethod"
              :loading="loading"
            >
              <el-option
                v-for="(item, index) in branchList"
                :key="index"
                :label="item.branchName"
                :value="item.branchCode"
              />
            </el-select>
          </el-form-item>
        </section>
        <section class="mb-[8px]">
          <div class="font-bold text-14px/[22px] mb-[16px]">税务信息</div>
          <el-form-item label="开票类型" prop="invoiceType">
            <el-select v-model="form.invoiceType" placeholder="请选择" clearable>
              <el-option :value="1" label="增值税专票" />
              <el-option :value="2" label="普通发票" />
              <el-option :value="3" label="专业发票" />
            </el-select>
          </el-form-item>
          <el-form-item label="税率" prop="taxRate">
            <el-input
              v-model="form.taxRate"
              @input="
                form.taxRate = form.taxRate.replace(
                  /^\D*(\d*(?:\.\d{0,8})?).*$/g,
                  '$1'
                )
              "
              placeholder="请输入"
              :suffix-icon="percentSvg"
            />
          </el-form-item>
          <el-form-item label="税号" prop="taxNo">
            <el-input v-model="form.taxNo" placeholder="请输入" />
          </el-form-item>
        </section>
      </el-form>
    </div>
    <template #footer>
      <div class="flex flex-row justify-end">
        <el-button type="primary" @click="handleSubmit">提交</el-button>
        <el-button @click="() => handleClose()">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
.el-form--inline .el-form-item {
  margin-right: 12px;
}
.el-input {
  --el-input-width: 256px !important;
}
.el-select {
  --el-select-width: 256px !important;
}
.chargerSelect {
  :deep(.el-select) {
    --el-select-width: 256px !important;
  }
}
.form-container {
  .address-item {
    width: 100%;
    margin-right: 0px;
  }
}
</style>
