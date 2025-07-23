<script setup lang="ts">
import { ref } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);
const props = defineProps({
  list: {
    type: Array,
    default: () => []
  }
});

const dialogVisible = ref(false);
const emits = defineEmits(["submit"]);

const handleSave = () => {
  dialogVisible.value = false;
  emits("submit");
};

const handleCancel = () => {
  dialogVisible.value = false;
};

defineExpose({
  open: () => {
    dialogVisible.value = true;
  },
  close: () => {
    dialogVisible.value = false;
  }
});
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="生产任务确认"
    width="1104px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-table :data="props.list" style="width: 100%">
      <el-table-column type="index" label="序号" width="80px" />
      <el-table-column
        prop="materialCode"
        label="交付订单号"
        width="184px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="customerName"
        label="客户名称"
        width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialCode"
        label="物料编码"
        width="112px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialName"
        label="物料名称"
        width="104px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialSpecs"
        label="物料规格"
        width="184px"
        show-overflow-tooltip
      />
      <el-table-column prop="boundType" label="物料类型" width="104px">
        <template #default="scope">
          <el-text>{{
            materialTypeList.find(
              val => val.dictLabelValue == scope.row.materialType
            )?.dictLabelName
          }}</el-text>
        </template>
      </el-table-column>
      <el-table-column
        prop="num"
        label="本次生产数量"
        width="136px"
        show-overflow-tooltip
      />
    </el-table>
    <template #footer>
      <div class="flex flex-row justify-end pt-[24px] pr-[16px] pl-[16px]">
        <el-button type="primary" @click="handleSave">确认</el-button>
        <el-button @click="handleCancel">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>
