<script setup lang="ts">
import { ref, onMounted } from "vue";
import { PAGINATIONFOOT } from "@/utils/staticData";
import router from "@/router";
import { getDictList } from "@/api/dict";
import { useMessage } from "@/hooks/useMessage";

defineOptions({ name: "manageTable" });

defineProps({
  tableHeight: { default: 0, type: Number },
  tableData: { type: Array, default: () => [] },
  pagination: { type: Object, default: () => {} }
});
const tableRef = ref<HTMLTableElement | null>(null);
const statusList = ref([]);
const { createNotification } = useMessage();

onMounted(() => {
  getDictList({ dictCode: "PRODUCE_OUTBOUND_STATUS" }).then(res => {
    statusList.value = res.data || [];
  });
});

/**
 * 跳转详情
 * @param id
 */
const goToDetail = (id: any) => {
  router.push({
    name: "producePickPage",
    query: {
      id: id
    }
  });
};
</script>

<template>
  <el-table
    ref="tableRef"
    :data="tableData"
    class="tableBox"
    style="width: 100%"
    :height="
      tableHeight - (pagination.total > pagination.size ? PAGINATIONFOOT : 0)
    "
  >
    <el-table-column type="index" label="序号" min-width="80px" />
    <el-table-column
      prop="applyCode"
      label="生产领料申请单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="taskCode"
      label="生产任务单号"
      min-width="184px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="outboundStatus"
      label="出库状态"
      min-width="112px"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <el-button
          :class="{
            'dark-btn': row.outboundStatus == 0,
            'green-btn': row.outboundStatus == 1,
            'blue-btn': row.outboundStatus == 2
          }"
        >
          {{
            statusList.find(
              (item: any) => item.dictLabelValue == row.outboundStatus
            )?.dictLabelName
          }}
        </el-button>
      </template>
    </el-table-column>
    <el-table-column
      prop="warehouseName"
      label="申请领料仓库"
      min-width="136px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="num"
      label="申请总数"
      min-width="136px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="createName"
      label="创建人"
      min-width="120px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="createTime"
      label="创建时间"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column
      prop="memo"
      label="备注"
      min-width="200px"
      show-overflow-tooltip
    />
    <el-table-column fixed="right" label="操作" align="left" min-width="180px">
      <template #default="{ row }">
        <el-button type="primary" link @click="goToDetail(row.id)"
          >详情</el-button
        >
      </template>
    </el-table-column>
  </el-table>
</template>
<style lang="scss" scoped>
.dark-btn {
  background-color: #f9e0c7;
  color: #d35a21;
  border: none;
  padding: 3px 8px;
  height: 24px;
  line-height: 24px;
}
.green-btn {
  background-color: #d2fadb;
  color: #00bf29;
  border: none;
  padding: 3px 8px;
  height: 24px;
  line-height: 24px;
}
.blue-btn {
  background-color: #d4e3fc;
  color: #0052d9;
  border: none;
  padding: 3px 8px;
  height: 24px;
  line-height: 24px;
}
</style>
