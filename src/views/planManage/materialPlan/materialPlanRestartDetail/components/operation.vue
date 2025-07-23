<script lang="ts" setup>
const props = defineProps({
  tableData: {
    type: Array,
    default: () => []
  }
});
</script>
<template>
  <div class="wrapper-operation">
    <div class="flex flex-row justify-between pb-[16px]">
      <p class="text-[16px] font-bold">交付批次信息</p>
    </div>
    <el-table
      class="tableBox"
      :data="props.tableData"
      height="210px"
      style="width: 100%"
    >
      <el-table-column type="index" label="序号" min-width="80" />
      <el-table-column prop="batchCode" label="交付批次号" min-width="208" />
      <el-table-column prop="createName" label="创建人" min-width="200" />
      <el-table-column prop="createDate" label="创建日期" min-width="280" />
      <el-table-column
        prop="planDeliverDate"
        label="计划交付日期"
        min-width="280"
      />
    </el-table>
  </div>
</template>