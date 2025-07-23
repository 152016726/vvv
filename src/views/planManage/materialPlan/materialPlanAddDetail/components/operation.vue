<script lang="ts" setup>
import { ref } from "vue";
import { getMrpDeliverBatchList } from "@/api/mrp";
import { useVModel } from "@vueuse/core";

const dateArea = ref([]);
const tableData = ref([]);

const props = defineProps({
  code: {
    type: String,
    default: ""
  }
});

const emits = defineEmits(["update:code"]);

const batchCode = useVModel(props, "code", emits);

const handleLoad = () => {
  getMrpDeliverBatchList({
    beginDate: dateArea.value[0] || "",
    endDate: dateArea.value[1] || ""
  }).then(res => {
    tableData.value = res.data || [];
  });
};

defineExpose({
  handleLoad
});
</script>
<template>
  <div class="wrapper-operation">
    <div class="flex flex-row justify-between pb-[16px]">
      <p class="text-[16px] font-bold">交付批次信息</p>
    </div>
    <div class="flex flex-row justify-between pb-[8px]">
      <div class="flex flex-row items-center">
        <span class="text-[14px] text-[rgba(0,0,0,0.6)] mr-[8px]">创建日期</span>
        <el-date-picker
          v-model="dateArea"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
        />
      </div>
      <el-button @click="handleLoad">可选交付批次加载</el-button>
    </div>
    <el-radio-group v-model="batchCode" style="width: 100%">
      <el-table
        class="tableBox"
        :data="tableData"
        height="210px"
        style="width: 100%"
      >
        <el-table-column label="" min-width="64">
          <template #default="{ row }">
            <el-radio :value="row.batchCode" size="default" />
          </template>
        </el-table-column>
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
    </el-radio-group>

  </div>
</template>