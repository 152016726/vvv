<script setup lang="ts">
import { ref, watch } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { purchasExchangeType } from "@/utils/staticData";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);

const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  tableHeight: {
    type: Number,
    default: 0
  },
  boundType: {
    type: [String, Number],
    default: ""
  }
});
const curRow = ref({});
const tableData = ref([]);
const tableRef = ref();
const formRef = ref();

const validateNum = (rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error());
  } else {
    callback();
  }
};

const rules = [
  {
    required: true,
    validator: validateNum,
    trigger: "blur"
  }
];

const emits = defineEmits(["setTotalData"]);

watch(
  () => props.list,
  (newVal: any) => {
    tableData.value = newVal;
  },
  { deep: true }
);

watch(
  tableData,
  (newVal: any) => {
    emits("setTotalData", newVal);
  },
  { deep: true }
);

const handleRowClick = (row: any) => {
  curRow.value = row;
};

const validateForm = () => {
  return new Promise((resolve, reject) => {
    formRef.value.validate((valid: any) => {
      if (valid) {
        resolve(true);
      } else {
        reject(false);
      }
    });
  });
};

defineExpose({
  getTableData: () => {
    return tableData.value;
  },
  validateForm: () => {
    return validateForm();
  }
});
</script>

<template>
  <el-form ref="formRef" :model="tableData">
    <el-table
      ref="tableRef"
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight"
      @row-click="handleRowClick"
    >
      <el-table-column type="index" label="序号" min-width="80px" />
      <el-table-column
        prop="materialCode"
        label="物料编码"
        min-width="128px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialName"
        label="物料名称"
        min-width="120px"
        show-overflow-tooltip
      />
      <el-table-column
        label="物料类型"
        prop="materialType"
        min-width="104px"
        show-overflow-tooltip
      >
        <template #default="scope">
          <el-text>{{
            materialTypeList.find(
              val => val.dictLabelValue == scope.row.materialType
            )?.dictLabelName
          }}</el-text>
        </template>
      </el-table-column>
      <el-table-column
        prop="materialSpecs"
        label="物料规格"
        min-width="200px"
        show-overflow-tooltip
      />
      <el-table-column label="可用库存" min-width="104px">
        <template #default="{ row }">
          <div class="columnBox flex flex-col">
            <el-text
              v-for="(item, index) in row.allocationList"
              :key="index"
              class="block"
            >
              {{ item.availableStock }}
            </el-text>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="historyAbnormalNum"
        label="净入库数量"
        min-width="120px"
      >
        <template #default="{ row }">
          <div class="columnBox flex flex-col">
            <el-text
              v-for="(item, index) in row.allocationList"
              :key="index"
              class="block"
            >
              {{ item.inboundNum }}
            </el-text>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="transitNum" label="物料入库仓库" min-width="144px">
        <template #default="{ row }">
          <div class="columnBox flex flex-col">
            <el-text
              v-for="(item, index) in row.allocationList"
              :key="index"
              class="block"
            >
              {{ item.warehouseName }}
            </el-text>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="num"
        :label="
          props.boundType === purchasExchangeType
            ? '本次换货数量'
            : '本次退货数量'
        "
        min-width="136px"
      >
        <template #default="{ row, $index }">
          <div class="columnBox flex flex-col">
            <el-form-item
              v-for="(item, index) in row.allocationList"
              :key="index"
              :prop="`${$index}.allocationList[${index}].num`"
              :rules="rules"
            >
              <el-input-number
                v-model="row.allocationList[index].num"
                class="block"
                :min="0"
                :controls="false"
                :max="
                  Math.min(
                    row.allocationList[index].availableStock,
                    row.allocationList[index].inboundNum
                  )
                "
              />
            </el-form-item>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </el-form>
</template>
<style lang="scss" scoped>
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
  .el-form-item {
    margin-bottom: 0;
    margin-right: 0;
  }
}
.columnBox {
  .block {
    margin-bottom: 10px;
    margin-left: 0;
    justify-content: flex-start;
    &:last-child {
      margin-bottom: 0;
    }
  }
}
</style>
