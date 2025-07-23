<script setup lang="ts">
import { ref, nextTick, watch } from "vue";
import { useVModel } from "@vueuse/core";
import editMaterial from "./components/editMaterial.vue";
import { sub, add } from "@/utils/caculate";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { useMessage } from "@/hooks/useMessage";

const { createConfirm, createNotification } = useMessage();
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
  }
});

const emits = defineEmits(["update:list", "list", "setTotalData"]);

const tableData = useVModel(props, "list", emits);
const curRow = ref({});
const editMaterialRef = ref();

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

const editRow = (row: any) => {
  curRow.value = row;
  nextTick(() => {
    editMaterialRef.value.open();
  });
};

const handleDeleteRow = (row: any, i: number) => {
  if (row.planNum === 0) {
    createConfirm({
      message: "确定删除该行吗？",
      center: false
    }).then(() => {
      tableData.value.splice(i, 1);
    });
  } else {
    createNotification({
      message: "该物料为计划物料，不允许删除",
      type: "error"
    });
    return;
  }
};

// 编辑行
const handleRowChange = (row: any) => {
  const t = tableData.value.findIndex(
    (item: any) =>
      item.materialCode + item.materialSpecsId ===
      row.materialCode + row.materialSpecsId
  );
  tableData.value[t] = { ...row };
};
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
      <el-table-column type="index" label="序号" min-width="100px">
        <template #default="{ row, $index }">
          <span>{{ $index + 1 }}&nbsp;</span>
          <div
            v-if="
              add(
                row.num,
                row.itemAllocationList?.reduce(
                  (acc, item) => add(acc, item.num),
                  0
                )
              ) > row.planNum
            "
            class="inline-flex items-center justify-center w-[36px] h-[24px] bg-[#F9D7D9] rounded-[4px] text-[10px] text-[#E34D59]"
          >
            超采
          </div>
        </template>
      </el-table-column>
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
        label="规格"
        min-width="160px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="unit"
        label="单位"
        min-width="80px"
        show-overflow-tooltip
      />
      <el-table-column
        label="物料类型"
        prop="materialType"
        min-width="104px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          {{
            materialTypeList.find(
              item => item.dictLabelValue === row.materialType
            )?.dictLabelName
          }}
        </template>
      </el-table-column>
      <el-table-column
        prop="planNum"
        label="计划采购数量"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="num"
        label="已采数量(净入库+在途)"
        min-width="200px"
        show-overflow-tooltip
      />
      <el-table-column
        label="待采购数量"
        min-width="120px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          {{ sub(row.planNum, row.num) }}
        </template>
      </el-table-column>
      <el-table-column label="供应商" min-width="240px" show-overflow-tooltip>
        <template #default="{ row }">
          <div v-for="item in row.itemAllocationList" :key="item.itemId">
            {{ item.supplierName || "请选择供应商" }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="本次采购量"
        min-width="120px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div v-for="item in row.itemAllocationList" :key="item.itemId">
            {{ item.num }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="采购单价" min-width="104px" show-overflow-tooltip>
        <template #default="{ row }">
          <div v-for="item in row.itemAllocationList" :key="item.itemId">
            {{ item.unitPrice }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="price"
        label="采购金额"
        min-width="120px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div v-for="item in row.itemAllocationList" :key="item.itemId">
            {{ item.price }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="赠品数量"
        prop="sampleNum"
        min-width="120px"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div v-for="item in row.itemAllocationList" :key="item.itemId">
            {{ item.sampleNum }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        fixed="right"
        label="操作"
        align="left"
        min-width="144px"
      >
        <template #default="{ row, $index }">
          <el-button type="primary" link @click="editRow(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDeleteRow(row, $index)"
            >删除行</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <editMaterial
      ref="editMaterialRef"
      :row="curRow"
      @submit="handleRowChange"
    />
  </div>
</template>
