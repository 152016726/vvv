<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { getSupplierList } from "@/api/supplier";
import { div, toFixed } from "@/utils/caculate";
import { useMessage } from "@/hooks/useMessage";

const { createNotification } = useMessage();
defineOptions({ name: "editMaterial" });
const props = defineProps({ row: { type: Object, default: () => ({}) } });
const emits = defineEmits(["submit"]);
// 初始行
const line = {
  supplierName: "",
  supplierCode: null, // 供应商编码
  num: 0, // 采购数量
  unitPrice: 0, // 采购单价
  price: 0, // 采购金额
  sampleNum: 0 // 赠品数量
};
const dialogVisible = ref(false);
const tableData = ref([]);
const supplierList = ref([]);
const formRef = ref(null);

// 供应商校验
const validateSupplier = (rule: any, value: any, callback: any) => {
  const i = tableData.value.findIndex(item => item.supplierCode === value);
  const lastIdx = tableData.value.findLastIndex(
    item => item.supplierCode === value
  );
  const flag = i !== lastIdx;
  if (!value) {
    callback(new Error("请选择供应商"));
  } else if (flag) {
    callback(new Error("供应商不能重复"));
  } else {
    callback();
  }
};

const rules = ref({
  required: true,
  validator: validateSupplier,
  trigger: "change"
});

// 供应商更改赋值供应商名称
const handleSupplierChange = (opt: any, index: number) => {
  const supplierName = supplierList.value.find(
    val => val.supplierCode === opt
  )?.supplierName;
  tableData.value[index].supplierName = supplierName;
};

onMounted(() => {
  // 供应商列表获取
  getSupplierList().then((rsp: any) => {
    supplierList.value = rsp.data || [];
  });
});

const handleSave = () => {
  formRef.value
    .validate()
    .then(() => {
      emits(
        "submit",
        Object.assign({}, props.row, {
          itemAllocationList: tableData.value.map(item => {
            item.unitPrice = +toFixed(div(item.price, item.num) || 0, 2);
            return item;
          })
        })
      );
      handleCancel();
    })
    .catch((err: any) => {
      const arr = [];
      for (const key in err) {
        if (!arr.includes(err[key][0].message)) {
          arr.push(err[key][0].message);
        }
      }
      arr.forEach((item: any, index) => {
        setTimeout(() => {
          createNotification({
            type: "error",
            message: item
          });
        }, 100 * index);
      });
    });
};

const handleCancel = () => {
  dialogVisible.value = false;
};

const addLine = () => {
  tableData.value.unshift({ ...line });
};

const delLine = (index: number) => {
  tableData.value.splice(index, 1);
};

defineExpose({
  open: () => {
    dialogVisible.value = true;
    tableData.value = props.row.itemAllocationList
      ? [...props.row.itemAllocationList]
      : [{ ...line }];
  }
});
</script>

<template>
  <div class="editMaterial">
    <el-dialog
      v-model="dialogVisible"
      title="编辑"
      width="940"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <el-descriptions class="pt-[24px] pb-[24px]">
        <el-descriptions-item label="物料编码：">
          {{ props.row.materialCode }}
        </el-descriptions-item>
        <el-descriptions-item label="物料名称：">
          {{ props.row.materialName }}
        </el-descriptions-item>
        <el-descriptions-item label="规格：">
          {{ props.row.materialSpecs }}
        </el-descriptions-item>
        <el-descriptions-item label="单位：">
          {{ props.row.unit }}
        </el-descriptions-item>
        <el-descriptions-item label="物料类型：">
          {{ props.row.unit }}
        </el-descriptions-item>
        <el-descriptions-item label="计划采购数量：">
          {{ props.row.planNum }}
        </el-descriptions-item>
        <el-descriptions-item label="已采购数量：">
          {{ props.row.num }}
        </el-descriptions-item>
        <el-descriptions-item label="已采购金额：">
          {{ props.row.price }}
        </el-descriptions-item>
      </el-descriptions>
      <el-form ref="formRef" :model="tableData" inline>
        <el-table
          class="tableBox"
          :data="tableData"
          height="400"
          style="width: 100%; max-height: 400px"
        >
          <el-table-column label="" width="112px">
            <template #default="{ $index }">
              <div class="flex flex-row justify-start items-center">
                <div
                  class="select-none w-[13px] h-[13px] border border-[rgba(0,0,0,0.6)] mr-[24px] rounded-[2px] cursor-pointer flex items-center justify-center"
                  @click="addLine"
                >
                  +
                </div>
                <div
                  v-if="$index !== 0"
                  class="select-none w-[13px] h-[13px] border border-[rgba(0,0,0,0.6)] rounded-[2px] cursor-pointer flex items-center justify-center"
                  @click="delLine($index)"
                >
                  -
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="num"
            label="采购数量"
            min-width="126"
            show-overflow-tooltip
          >
            <template #default="{ $index }">
              <el-input-number
                v-model="tableData[$index].num"
                :controls="false"
                :min="0"
                :max="10000"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="unitPrice"
            label="采购单价"
            min-width="168"
            show-overflow-tooltip
          >
            <template #default="{ $index }">
              {{
                toFixed(div(tableData[$index].price, tableData[$index].num), 2)
              }}
            </template>
          </el-table-column>
          <el-table-column
            prop="price"
            min-width="120"
            label="采购金额"
            show-overflow-tooltip
          >
            <template #default="{ $index }">
              <el-input-number
                v-model="tableData[$index].price"
                :controls="false"
                :min="0"
                :max="1000000"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="supplierCode"
            label="供应商"
            min-width="208"
            show-overflow-tooltip
          >
            <template #default="{ $index }">
              <el-form-item :prop="`[${$index}].supplierCode`" :rules="rules">
                <el-select
                  v-model="tableData[$index].supplierCode"
                  filterable
                  placeholder="请选择供应商"
                  @change="opt => handleSupplierChange(opt, $index)"
                  clearable
                >
                  <el-option
                    v-for="item in supplierList"
                    :key="item.supplierCode"
                    :label="item.supplierName"
                    :value="item.supplierCode"
                  />
                </el-select>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column
            prop="sampleNum"
            label="赠品数量"
            min-width="120"
            show-overflow-tooltip
          >
            <template #default="{ $index }">
              <el-input-number
                v-model="tableData[$index].sampleNum"
                :controls="false"
                :min="0"
                :max="10000"
              />
            </template>
          </el-table-column>
        </el-table>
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
.editMaterial {
  :deep(.el-dialog__body) {
    padding-left: 16px;
    padding-right: 16px;
  }
  :deep(.el-descriptions__label:not(.is-bordered-label)) {
    margin-right: 0;
  }
  :deep(.el-form-item) {
    margin-bottom: 0;
    margin-right: 0;
  }
  .el-descriptions {
    :deep(.el-descriptions__label) {
      color: rgba(0, 0, 0, 0.6);
    }
    :deep(.el-descriptions__content) {
      color: rgba(0, 0, 0, 0.9);
    }
  }
}
</style>
