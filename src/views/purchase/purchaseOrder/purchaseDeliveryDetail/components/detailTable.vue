<script setup lang="ts">
import { ref, watch } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";

const systemStore = useSystemStoreWithOut();
const { warehouseList, materialTypeList } = storeToRefs(systemStore);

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

const tableData = ref([]);
const curRow = ref({});

watch(
  () => props.list,
  (newVal: any) => {
    tableData.value = newVal;
  },
  { deep: true }
);

const handleRowClick = (row: any) => {
  curRow.value = row;
};

/**
 * 操作按钮点击
 * @param rowIndex 行索引
 * @param i allocationList中的索引
 */
const btnClick = (rowIndex: number, i: number) => {
  if (i === 0) {
    tableData.value[rowIndex].allocationList.push(
      Object.assign({}, tableData.value[rowIndex].allocationList[0], {
        warehouseCode: "",
        num: ""
      })
    );
  } else {
    tableData.value[rowIndex].allocationList.splice(i, 1);
  }
};
defineExpose({
  getTableData: () => tableData.value
});
</script>

<template>
  <div>
    <el-table
      class="tableBox"
      :data="tableData"
      style="width: 100%"
      :height="tableHeight"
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
      <el-table-column
        prop="num"
        label="采购数量"
        min-width="120px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="unitPrice"
        label="采购单价"
        min-width="120px"
        show-overflow-tooltip
      />
      <el-table-column label="目标仓库" min-width="160px">
        <template #default="{ row }">
          <div class="columnBox flex flex-col">
            <el-select
              v-for="(item, index) in row.allocationList"
              :key="index"
              v-model="item.warehouseCode"
              class="block"
              clearable
              placeholder="请选择"
            >
              <el-option
                v-for="item in warehouseList"
                :key="item.warehouseCode"
                :value="item.warehouseCode"
                :label="item.warehouseName"
              />
            </el-select>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="目标仓库采购数量"
        min-width="160px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div class="columnBox flex flex-col">
            <el-input
              v-for="(item, index) in row.allocationList"
              :key="index"
              v-model="item.num"
              placeholder="请输入"
              class="block"
            />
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
            <el-button
              v-for="(item, index) in row.allocationList"
              :key="index"
              link
              :type="index === 0 ? 'primary' : 'danger'"
              class="btn block"
              @click="btnClick($index, index)"
            >
              {{ index === 0 ? "添加仓库" : "删除仓库" }}
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<style lang="scss" scoped>
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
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
  .btn {
    height: 32px;
    line-height: 32px;
  }
}
</style>
