<script setup lang="ts">
import { ref, watch } from "vue";
import { sub } from "@/utils/caculate";
import { storeToRefs } from "pinia";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { getQueryMultiMaterialStock } from "@/api/warehouseInventory";
import bulkDeliveryDialog from "./components/bulkDeliveryDialog.vue";
import { useMessage } from "@/hooks/useMessage";
const FORM_HEIGHT = 40; // 查询搜索表单高度

const systemStore = useSystemStoreWithOut();
const { materialTypeList, warehouseList } = storeToRefs(systemStore);
const { createNotification } = useMessage();
const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  tableHeight: {
    type: Number,
    default: 0
  },
  deliverCode: {
    type: String,
    default: ""
  },
  originTableData: {
    type: Array,
    default: () => []
  }
});

const emits = defineEmits(["setTableData"]);

const tableData = ref([]);
const curRow = ref({});
const tableRef = ref(null);
const dialogRef = ref(null);
const formRef = ref(null);
const form = ref({
  materialCode: "",
  materialName: "",
  materialType: ""
});
const totalSelection = ref([]);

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
  totalSelection,
  () => {
    filterTableDataIsDisabled();
  },
  { deep: true }
);

// 切换表格内的数据是否禁用
const filterTableDataIsDisabled = () => {
  tableData.value.forEach(item => {
    const res = totalSelection.value.find(
      val =>
        val.materialSpecsId + val.materialCode ===
        item.materialSpecsId + item.materialCode
    );
    if (item.outboundQuantity === 0 || !item.outboundQuantity) {
      if (!!item.children) {
        if (res) {
          setTableDataDisabled(item.children);
        } else {
          setToggleTableDataDisabled(item.children, item);
        }
      }
    }
  });
};

/**
 * 设置表格数据是否禁用
 * @param list 表格数据
 * @param item 当前行数据
 */
const setToggleTableDataDisabled = (list: any, item: any) => {
  if (
    !list.some(val =>
      totalSelection.value.find(
        v =>
          val.materialSpecsId + val.materialCode ===
          v.materialSpecsId + v.materialCode
      )
    )
  ) {
    // 如果当前list都没有一条被选中，则设置上一行item数据不禁用
    if (
      (item.outboundQuantity === 0 || !item.outboundQuantity) &&
      item.disabled
    ) {
      item.disabled = false;
    }
  }
  list.forEach(val => {
    val.disabled = false;
    const r = totalSelection.value.find(
      v =>
        val.materialSpecsId + val.materialCode ===
        v.materialSpecsId + v.materialCode
    );
    if (r) {
      // 如果当前行数据被选中，则设置上级数据禁用
      item.disabled = true;
    }
    if (val.outboundQuantity === 0 || !val.outboundQuantity) {
      if (!!val.children) {
        if (r) {
          // 如果当前行数据被选中，则设置下级数据禁用
          setTableDataDisabled(val.children);
        } else {
          setToggleTableDataDisabled(val.children, val);
        }
      }
    }
  });
};

/**
 * 设置表格下级children数据禁用
 * @param list 表格数据
 */
const setTableDataDisabled = (list: any) => {
  list.forEach(item => {
    if (item.children) {
      setTableDataDisabled(item.children);
    }
    item.disabled = true;
  });
};

const handleRowClick = (row: any) => {
  curRow.value = row;
};

// 一键填充
const fillData = (opt: any) => {
  let result = [];
  totalSelection.value.forEach(item => {
    result.push(Object.assign({}, item, opt));
  });
  getQueryMultiMaterialStock(result).then(res => {
    const result = res.data || [];
    totalSelection.value.forEach(item => {
      const res = result.find(
        val => val.materialSpecsId === item.materialSpecsId
      );
      if (res) {
        item.warehouseCode = res.warehouseCode;
        item.instockNum = res.instockNum;
      }
    });
  });
};

// 出库仓库改变
const warehouseCodeChange = (code: string, row: any) => {
  getQueryMultiMaterialStock([
    {
      materialCode: row.materialCode,
      materialSpecsId: row.materialSpecsId,
      warehouseCode: code
    }
  ]).then(res => {
    const result = res.data || [];
    targetSetColumnWarehouse(tableData.value, result[0]);
  });
};

/**
 * 设置目标物料的仓库
 * @param row 目标物料
 * @param opt 目标仓库的数据
 */
const targetSetColumnWarehouse = (list: any, opt: any) => {
  return list.some(item => {
    if (item.children) {
      const result = targetSetColumnWarehouse(item.children, opt);
      if (result) {
        return true;
      }
    }
    if (item.materialSpecsId === opt.materialSpecsId) {
      item.warehouseCode = opt.warehouseCode;
      item.instockNum = opt.instockNum;
      return true;
    }
    return false;
  });
};

// 重置
const handleReset = () => {
  formRef.value.resetFields();
};

// 查询筛选
const handleSearch = () => {
  tableData.value = filterTableData(props.originTableData);
};

/**
 * 过滤originTableData
 * @param list 物料列表
 */
const filterTableData = (list: any) => {
  return list.filter(item => {
    if (item.children) {
      const res = filterTableData(item.children);
      if (res.length > 0) {
        return true;
      }
    }
    return Object.keys(form.value).every(key => {
      const str = form.value[key].trim();
      if (str && typeof item[key] === "number") {
        return str == item[key];
      }
      return str ? item[key]?.includes(str) : true;
    });
  });
};

const openDialog = () => {
  if (totalSelection.value.length === 0) {
    createNotification({ type: "warning", message: "请先选择物料" });
    return;
  }
  dialogRef.value.toggleVisible();
};

// 获取物料行号
const getRowIndex = (row: any) => {
  let rowIndex = null;
  tableData.value.some((item, index) => {
    if (item.children) {
      rowIndex = (index + 1).toString();
      const result = targetgetColumnRowIndex(
        item.children,
        row,
        rowIndex,
        val => (rowIndex = val)
      );
      if (result) {
        return true;
      }
    }
    if (
      item.materialSpecsId === row.materialSpecsId &&
      item.materialCode === row.materialCode
    ) {
      rowIndex = (index + 1).toString();
      return true;
    }
    return false;
  });
  return rowIndex;
};

/**
 * 获取物料行号
 * @param list 物料列表
 * @param opt 目标物料
 * @param rowIndex 行号
 * @param setRowIndex 设置行号
 */
const targetgetColumnRowIndex = (
  list: any,
  opt: any,
  rowIndex: number | string,
  setRowIndex: (val: number | string) => void
) => {
  return list.some((item, index) => {
    if (item.children) {
      const result = targetgetColumnRowIndex(
        item.children,
        opt,
        setRowIndex(rowIndex + "-" + (index + 1)),
        setRowIndex
      );
      if (result) {
        return true;
      }
    }
    if (
      item.materialSpecsId === opt.materialSpecsId &&
      item.materialCode === opt.materialCode
    ) {
      setRowIndex(rowIndex + "-" + (index + 1));
      return true;
    }
    return false;
  });
};

// 全选事件监听
const toggleAll = (selection: any) => {
  if (selection.length === 0) {
    totalSelection.value = [];
  } else {
    totalSelection.value = tableData.value;
  }
};

// 单选按钮是否选中
const getIsSelected = (row: any) => {
  return totalSelection.value.some(
    item =>
      item.materialCode + item.materialSpecsId ===
      row.materialCode + row.materialSpecsId
  );
};

// 单选按钮点击事件
const toggleRowSelection = (row: any) => {
  tableRef.value.toggleRowSelection(row);
  const index = totalSelection.value.findIndex(
    val =>
      val.materialCode + val.materialSpecsId ===
      row.materialCode + row.materialSpecsId
  );
  if (index === -1) {
    totalSelection.value.push(row);
  } else {
    totalSelection.value.splice(index, 1);
  }
};

// 仓库点击事件
const warehouseCodeClick = (row: any) => {
  if (row.disabled && row.isForbid) {
    const result = getRowIndex(row);
    if (result.length > 1) {
      createNotification({
        type: "warning",
        message: "物料已以半成品出库，不允许以成品/原材料形式出库"
      });
    } else {
      createNotification({
        type: "warning",
        message: "物料已以成品出库，不允许以半成品/原材料形式出库"
      });
    }
    return;
  }
};

defineExpose({
  getTableData: () => {
    return tableData.value;
  },
  getTableColumnList: () => totalSelection.value
});
</script>

<template>
  <div>
    <div class="flex flex-row justify-between">
      <el-form ref="formRef" class="form mb-[-16px]" :model="form" inline>
        <el-form-item label="物料编码">
          <el-input v-model="form.materialCode" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="form.materialName" placeholder="请输入" />
        </el-form-item>
        <el-form-item class="no-margin" label="物料类型" prop="materialType">
          <el-select v-model="form.materialType" placeholder="请选择">
            <el-option
              v-for="item in materialTypeList"
              :key="item.dictLabelValue"
              :label="item.dictLabelName"
              :value="item.dictLabelValue"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <div class="inline-flex mb-[8px]">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button @click="openDialog">填充仓库</el-button>
      </div>
    </div>
    <el-table
      ref="tableRef"
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight - FORM_HEIGHT"
      row-key="materialSpecsId"
      :treeProps="{
        checkStrictly: true
      }"
      @row-click="handleRowClick"
      @select-all="toggleAll"
    >
      <el-table-column type="selection" min-width="64">
        <template #default="{ row }">
          <div
            class="checkbox"
            :class="{
              'is-checked': getIsSelected(row),
              'is-disabled': row.disabled
            }"
            @click.prevent.stop="row.disabled ? null : toggleRowSelection(row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="序号" min-width="80px">
        <template #default="scope">
          {{ getRowIndex(scope.row) }}
        </template>
      </el-table-column>
      <el-table-column prop="materialCode" label="物料编码" min-width="120px" />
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
      <el-table-column
        prop="unit"
        label="单位"
        min-width="80px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="deviceCode"
        label="设备编号"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="demandNum"
        label="下单数量"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="warehouseCode"
        label="出库仓库"
        min-width="136px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div class="cursor-pointer" @click="warehouseCodeClick(row)">
            <el-select
              v-model="row.warehouseCode"
              :placeholder="row.disabled ? '-' : '请选择'"
              :disabled="row.disabled"
              @change="val => warehouseCodeChange(val, row)"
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
        prop="instockNum"
        label="可用库存"
        min-width="136px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-text>{{
            row.instockNum || row.instockNum === 0
              ? row.instockNum
              : row.disabled
                ? "-"
                : "选仓库后显示"
          }}</el-text>
        </template>
      </el-table-column>
      <el-table-column
        prop="outboundQuantity"
        label="已出库数量"
        min-width="120px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-text>{{
            row.outboundQuantity || row.outboundQuantity === 0
              ? row.outboundQuantity
              : row.disabled
                ? "-"
                : "选仓库后显示"
          }}</el-text>
        </template>
      </el-table-column>
      <el-table-column
        prop="num"
        label="本次出库数量"
        min-width="120px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <el-input-number
            v-model="row.num"
            :placeholder="row.disabled ? '-' : '请输入'"
            :controls="false"
            :max="
              Math.min(row.instockNum, sub(row.demandNum, row.outboundQuantity))
            "
            :min="0"
            :disabled="row.disabled"
          />
        </template>
      </el-table-column>
    </el-table>
    <bulkDeliveryDialog ref="dialogRef" @setCode="fillData" />
  </div>
</template>
<style scoped lang="scss">
.form {
  .el-button {
    min-width: 60px;
    padding: 10px 6px;
  }
  .no-margin {
    margin-right: 0;
  }
}
.tableBox {
  :deep(.cell) {
    .el-table__indent,
    .el-table__placeholder {
      display: none;
    }
  }
}
</style>
