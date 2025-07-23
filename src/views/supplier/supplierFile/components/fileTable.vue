<script setup lang="ts">
import { PAGINATIONFOOT } from "@/utils/staticData";
import { useMessage } from "@/hooks/useMessage";
import { setSupplierDelete } from "@/api/supplier";
import supplierFileDialog from "./supplierFileDialog.vue";
import supplierDetailDialog from "./supplierDetailDialog.vue";
import { ref } from "vue";

const { createConfirm, createNotification } = useMessage();

defineOptions({ name: "fileTable" });

defineProps({
  tableHeight: { default: 0, type: Number },
  tableData: { type: Array, default: () => [] },
  pagination: { type: Object, default: () => {} }
});

const emits = defineEmits(["handleSearch"]);
const curRow = ref({});
const visible = ref(false);
const detailVisible = ref(false);

const handleSelectionChange = () => {};

const handleEdit = row => {
  curRow.value = row;
  visible.value = true;
};

const handleDelete = row => {
  createConfirm({
    message: "确定删除该供应商吗？",
    center: false
  }).then(() => {
    setSupplierDelete({ id: row.id }).then(res => {
      createNotification({
        type: "success",
        message: res.msg
      });
      emits("handleSearch");
    });
  });
};

const handleDetail = row => {
  curRow.value = row;
  detailVisible.value = true;
};

const initData = () => {
  emits("handleSearch");
};
</script>

<template>
  <el-table
    :data="tableData"
    class="tableBox"
    style="width: 100%"
    :height="
      tableHeight - (pagination.total > pagination.size ? PAGINATIONFOOT : 0)
    "
    row-key="id"
    @selection-change="handleSelectionChange"
  >
    <el-table-column type="index" label="序号" min-width="80px" />
    <el-table-column
      prop="supplierCode"
      show-overflow-tooltip
      label="供应商编号"
      min-width="136"
    />
    <el-table-column
      prop="supplierName"
      show-overflow-tooltip
      label="供应商名称"
      min-width="240"
    />
    <el-table-column
      prop="supplierAbbr"
      show-overflow-tooltip
      label="供应商简称"
      min-width="160"
    />
    <el-table-column
      prop="leaderUserName"
      show-overflow-tooltip
      label="负责人"
      min-width="124"
    />
    <el-table-column
      prop="createTime"
      show-overflow-tooltip
      label="创建时间"
      min-width="200"
    />
    <el-table-column
      prop="supplierType"
      label="类型"
      min-width="90"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <el-text>{{
          row.supplierType == 1
            ? "法人"
            : row.supplierType == 2
              ? "个体户"
              : row.supplierType == 3
                ? "个人"
                : ""
        }}</el-text>
      </template>
    </el-table-column>
    <el-table-column prop="status" label="是否合作" min-width="120">
      <template #default="{ row }">
        <el-text>{{ row.status == 1 ? "是" : "否" }}</el-text>
      </template>
    </el-table-column>
    <el-table-column
      prop="contactsName"
      show-overflow-tooltip
      label="联系人"
      min-width="120"
    />
    <el-table-column
      prop="contactsMobile"
      show-overflow-tooltip
      label="联系方式"
      min-width="136"
    />
    <el-table-column
      prop="address"
      show-overflow-tooltip
      label="联系地址"
      min-width="320"
    />
    <el-table-column fixed="right" label="操作" align="left" min-width="180">
      <template #default="{ row }">
        <el-button type="primary" link size="small" @click="handleDetail(row)"
          >详情</el-button
        >
        <el-button type="primary" link size="small" @click="handleEdit(row)"
          >修改</el-button
        >
        <el-button type="danger" link size="small" @click="handleDelete(row)"
          >删除</el-button
        >
      </template>
    </el-table-column>
  </el-table>
  <supplierFileDialog
    :id="curRow.id"
    v-model:visible="visible"
    is-edit
    @submit="initData"
  />
  <supplierDetailDialog :id="curRow.id" v-model:visible="detailVisible" />
</template>
