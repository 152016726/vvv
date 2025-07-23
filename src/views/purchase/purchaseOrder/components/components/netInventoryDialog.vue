<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { getDictList } from "@/api/dict";
defineOptions({ name: "netInventoryDialog" });

const visible = ref(false);
const tableData = ref([]);
const boundTypeList = ref([]);

onMounted(() => {
  getDictList({ dictCode: "BOUND_TYPE" }).then(res => {
    boundTypeList.value = res.data || [];
  });
});
const open = () => {
  visible.value = true;
};
const close = () => {
  visible.value = false;
};

defineExpose({ open, close });

</script>
<template>
  <el-dialog v-model="visible" title="净入库数量" width="840">
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="boundType" label="出/入库类型">
        <template #default="{ row }">
          {{
            boundTypeList.find(
              (item: any) => item.dictLabelValue === row.boundType
            )?.dictLabelName
          }}
        </template>
      </el-table-column>
      <el-table-column prop="materialName" label="出/入库数量" />
      <el-table-column prop="num" label="关联单据" />
      <el-table-column prop="num" label="数量" />
      <el-table-column prop="num" label="剩余数量" />
    </el-table>
  </el-dialog>
</template>
<style lang="scss" scoped>

</style>