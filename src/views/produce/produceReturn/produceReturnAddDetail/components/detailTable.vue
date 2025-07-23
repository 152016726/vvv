<script setup lang="ts">
import { ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useSystemStoreWithOut } from "@/store/modules/system";

const ADD_LINE_HEIGHT = 40; // 添加行高度
const systemStore = useSystemStoreWithOut();
const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  tableHeight: {
    type: Number,
    default: 0
  },
  preWarehouseCode: {
    type: [String, Number],
    default: ""
  }
});

const emits = defineEmits(["setTableData", "handleSearch"]);

const tableData = ref([]);
const curRow = ref({});
const curRowIndex = ref(null);
const tableRef = ref(null);
const { warehouseList, materialTypeList } = storeToRefs(systemStore);
const validateFormRef = ref(null);
const form = ref({
  materialCode: "",
  materialName: ""
});

const formRef = ref(null);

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
    emits("setTableData", newVal);
  },
  { deep: true }
);

watch(
  () => props.preWarehouseCode,
  (newVal: any, oldVal: any) => {
    if (!oldVal) return;
    tableData.value = [];
    curRow.value = {};
    curRowIndex.value = null;
  }
);

const handleRowClick = (row: any) => {
  curRow.value = row;
};

const handleReset = () => {
  formRef.value.resetFields();
};

// 查询
const handleSearch = () => {
  emits("handleSearch", form.value);
};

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

const validateForm = () => {
  return new Promise((resolve, reject) => {
    validateFormRef.value.validate((valid: any) => {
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
  <div>
    <div class="flex flex-row justify-between">
      <div class="flex flex-row">
        <el-form ref="formRef" class="mb-[-16px]" :model="form" inline>
          <el-form-item label="物料编码" prop="materialCode">
            <el-input v-model="form.materialCode" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="物料名称" prop="materialName">
            <el-input v-model="form.materialName" placeholder="请输入" />
          </el-form-item>
        </el-form>
        <div class="inline-flex mb-[8px] pr-[30px]">
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </div>
    </div>
    <el-form ref="validateFormRef" :model="tableData">
      <el-table
        ref="tableRef"
        class="tableBox"
        :data="tableData"
        style="width: 100%"
        :height="tableHeight - ADD_LINE_HEIGHT"
        @row-click="handleRowClick"
      >
        <el-table-column type="index" label="序号" min-width="100px" />
        <el-table-column
          prop="materialCode"
          label="物料编码"
          min-width="104px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="materialName"
          label="物料名称"
          min-width="160px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="materialSpecs"
          label="物料规格"
          min-width="160px"
          show-overflow-tooltip
        >
          <template #default="scope">
            <el-text>{{
              scope.row.materialSpecsName || scope.row.materialSpecs
            }}</el-text>
          </template>
        </el-table-column>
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
        <el-table-column label="已领数量" min-width="104px" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="columnBox flex flex-col">
              <el-text
                v-for="(item, index) in row.warehouseList"
                :key="index"
                class="block btn-link"
              >
                {{ item.appliedNum }}
              </el-text>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="已申请退料数量"
          min-width="152px"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <div class="columnBox flex flex-col">
              <el-text
                v-for="(item, index) in row.warehouseList"
                :key="index"
                class="block btn-link"
              >
                {{ item.returnedNum }}
              </el-text>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="待申请退料数量"
          min-width="152px"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <div class="columnBox flex flex-col">
              <el-text
                v-for="(item, index) in row.warehouseList"
                :key="index"
                class="block btn-link"
              >
                {{ item.pendingApplyNum }}
              </el-text>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="num" label="申请退回仓库" min-width="136px">
          <template #default="{ row }">
            <div class="columnBox flex flex-col">
              <el-text
                v-for="(item, index) in row.warehouseList"
                :key="index"
                class="block btn-link"
              >
                {{
                  warehouseList.find(
                    val => val.warehouseCode === item.warehouseCode
                  )?.warehouseName
                }}
              </el-text>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="本次申请退料数量" prop="num" min-width="160px">
          <template #default="{ row, $index }">
            <div class="columnBox flex flex-col">
              <el-form-item
                v-for="(val, index) in row.warehouseList"
                :key="index"
                :prop="`${$index}.warehouseList[${index}].num`"
                :rules="rules"
              >
                <el-input-number
                  v-model="row.warehouseList[index].num"
                  placeholder="请输入"
                  :controls="false"
                  :max="val.pendingApplyNum"
                  :min="0"
                  class="block"
                  :class="{
                    'no-margin-bottom': index === row.warehouseList.length - 1
                  }"
                />
              </el-form-item>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
  </div>
</template>
<style scoped lang="scss">
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
  .el-form-item {
    margin-bottom: 0;
    margin-right: 0;
    .block {
      &.no-margin-bottom {
        margin-bottom: 0;
      }
    }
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
.btn-link {
  height: 32px;
  line-height: 32px;
}
</style>