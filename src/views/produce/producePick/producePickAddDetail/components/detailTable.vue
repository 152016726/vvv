<script setup lang="ts">
import { ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { useMessage } from "@/hooks/useMessage";
import {
  queryMaterialStock,
  getQueryMultiMaterialStock
} from "@/api/warehouseInventory";
import { isNumber } from "@pureadmin/utils";
import bulkDeliveryDialog from "./components/bulkDeliveryDialog.vue";
import { add, sub } from "@/utils/caculate";
import _ from "lodash-es";

const ADD_LINE_HEIGHT = 40; // 添加行高度
const { createConfirm, createNotification } = useMessage();
const systemStore = useSystemStoreWithOut();
const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  tableHeight: {
    type: Number,
    default: 0
  }
});

const emits = defineEmits(["setTableData", "handleSearch"]);

const tableData = ref([]);
const curRow = ref({});
const tableRef = ref(null);
const { warehouseList, materialTypeList } = storeToRefs(systemStore);
const multipleSelection = ref([]);
const form = ref({
  materialCode: "",
  materialName: ""
});
const formRef = ref(null);
const dialogRef = ref(null);
const validateFormRef = ref(null);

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

const handleRowClick = (row: any) => {
  curRow.value = row;
};

// 一键填充
const fillData = () => {
  tableData.value.forEach(item => {
    if (item.allocationList.length) {
      item.allocationList = [
        Object.assign({}, item.allocationList[0], {
          num: Math.min(
            item.pendingApplyNum,
            item.allocationList[0].instockNum || 0
          )
        })
      ];
    }
  });
};

/**
 * 删除行
 */
const handleDeleteRow = (i: number, index: number) => {
  createConfirm({
    message: "确定删除该行吗？",
    center: false
  }).then(() => {
    tableData.value[i].allocationList.splice(index, 1);
  });
};

/**
 * 添加行
 * @param row 当前行
 * @param i 当前行索引
 */
const handleAddRow = (row: any, i: number) => {
  if (row.allocationList.length >= 3) {
    createNotification({
      type: "error",
      message: "统一物料最多只能从3个不同仓库中出库"
    });
    return;
  }
  tableData.value[i].allocationList.push({
    warehouseCode: null,
    instockNum: null,
    num: null
  });
};

const handleSelectionChange = (val: any) => {
  multipleSelection.value = val;
};

/**
 * 修改仓库号
 * @param row 当前行
 */
const warehouseChangeHandle = (row: any, item: any, index: number) => {
  if (!item.warehouseCode) {
    item.instockNum = null;
    item.num = null;
    return;
  }
  const isSameWarehouse = row.allocationList.some(
    (val: any, i: number) =>
      i !== index && val.warehouseCode === item.warehouseCode
  );
  if (isSameWarehouse) {
    createNotification({
      type: "error",
      message: "同一物料申请出库仓库不能重复"
    });
    item.warehouseCode = null;
    item.instockNum = null;
    item.num = null;
    return;
  }
  queryMaterialStock({
    warehouseCode: item.warehouseCode,
    materialCode: row.materialCode,
    materialSpecsId: row.materialSpecsId
  }).then((res: any) => {
    const instockNum = res.data?.instockNum;
    item.instockNum = isNumber(instockNum) ? instockNum : 0;
    item.num = 0;
  });
};

// 批量填充仓库
const setInventoryFill = (opt: any) => {
  let result = [];
  multipleSelection.value.forEach(item => {
    result.push(Object.assign({}, item, opt));
  });
  getQueryMultiMaterialStock(result).then(res => {
    const result = res.data || [];
    multipleSelection.value.forEach(item => {
      const data = result.find(
        val =>
          val.materialSpecsId + val.materialCode ===
          item.materialSpecsId + item.materialCode
      );
      if (data) {
        // 提交后所有物料首行出库仓库重置，其他行仓库清空
        item.allocationList.forEach((val, index) => {
          if (index === 0) {
            val.warehouseCode = data.warehouseCode;
            val.instockNum = data.instockNum;
          } else {
            val.warehouseCode = null;
            val.instockNum = null;
            val.num = null;
          }
        });
      }
    });
  });
};

// 重置
const handleReset = () => {
  formRef.value.resetFields();
};

// 选择项变化时的处理
const clickInventory = () => {
  if (multipleSelection.value.length === 0) {
    createNotification({
      type: "error",
      message: "请先选择出库仓库"
    });
    return;
  }
  dialogRef.value.toggleVisible();
};

// 查询
const handleSearch = () => {
  emits("handleSearch", form.value);
};

/**
 * 获取最小输入数量
 * @param row 当前行
 */
const getMinInputNum = (row: any, item: any, index: number) => {
  let result = 0;
  row.allocationList.forEach((val: any, i: number) => {
    if (i !== index) {
      result = add(result, val.num || 0);
    }
  });
  // 若一个物料从多个仓库出，申请数量之和不得大于待申请数量
  const minNum = sub(row.pendingApplyNum, result);
  return _.min([row.pendingApplyNum, item.instockNum || 0, minNum]);
};

const validateNum = (rule: any, value: any, callback: any) => {
  if (!value && value !== 0) {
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
      <el-button @click="clickInventory">批量填充仓库</el-button>
    </div>
    <el-form ref="validateFormRef" :model="tableData">
      <el-table
        ref="tableRef"
        class="tableBox"
        :data="tableData"
        style="width: 100%"
        :height="tableHeight - ADD_LINE_HEIGHT"
        @row-click="handleRowClick"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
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
            <el-text
              >{{ scope.row.materialSpecsName || scope.row.materialSpecs }}
            </el-text>
          </template>
        </el-table-column>
        <el-table-column
          label="物料类型"
          prop="materialType"
          min-width="104px"
          show-overflow-tooltip
        >
          <template #default="scope">
            <el-text
              >{{
                materialTypeList.find(
                  val => val.dictLabelValue == scope.row.materialType
                )?.dictLabelName
              }}
            </el-text>
          </template>
        </el-table-column>
        <el-table-column
          prop="requiredNum"
          label="需求数量"
          min-width="104px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="appliedNum"
          label="已申请领料数量"
          min-width="152px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="returnedNum"
          label="已退物料数量"
          min-width="136px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="pendingApplyNum"
          label="待申请数量"
          min-width="120px"
          show-overflow-tooltip
        />
        <el-table-column label="申请出库仓库" min-width="160px">
          <template #default="{ row }">
            <div class="columnBox flex flex-col">
              <el-select
                v-for="(item, index) in row.allocationList"
                :key="index"
                v-model="item.warehouseCode"
                class="block"
                placeholder="请选择仓库"
                clearable
                @change="warehouseChangeHandle(row, item, index)"
              >
                <el-option
                  v-for="item in warehouseList"
                  :key="item.warehouseCode"
                  :label="item.warehouseName"
                  :value="item.warehouseCode"
                />
              </el-select>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="可用库存"
          min-width="104px"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <div class="columnBox flex flex-col">
              <el-text
                v-for="(item, index) in row.allocationList"
                :key="index"
                class="block btn-link"
              >
                {{ item.instockNum }}
              </el-text>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="num" min-width="136px">
          <template #header>
            <span>本次申请数量</span><br />
            (
            <el-button type="primary" link @click="fillData">一键全填</el-button>
            )
          </template>
          <template #default="{ row, $index }">
            <div class="columnBox flex flex-col">
              <el-form-item
                v-for="(item, index) in row.allocationList"
                :key="index"
                :prop="`${$index}.allocationList[${index}].num`"
                :rules="rules"
              >
                <el-input-number
                  v-model="item.num"
                  placeholder="请输入"
                  :controls="false"
                  :max="getMinInputNum(row, item, index)"
                  :min="0"
                  class="block"
                  :class="{
                    'no-margin-bottom': index === row.allocationList.length - 1
                  }"
                />
              </el-form-item>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          fixed="right"
          label="操作"
          align="left"
          min-width="104px"
        >
          <template #default="{ row, $index }">
            <div class="columnBox flex flex-col">
              <div
                v-for="(item, index) in row.allocationList"
                :key="index"
                class="block"
              >
                <el-button
                  v-if="!index"
                  type="primary"
                  link
                  class="btn-link"
                  @click="handleAddRow(row, $index)"
                >
                  添加仓库
                </el-button>
                <el-button
                  v-else
                  type="danger"
                  link
                  class="btn-link"
                  @click="handleDeleteRow($index, index)"
                >
                  删除仓库
                </el-button>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <bulkDeliveryDialog ref="dialogRef" @setCode="setInventoryFill" />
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
