<script setup lang="ts">
import { ref, watch, reactive, onMounted } from "vue";
import { getMaterialTreeList } from "@/api/materialTree";

defineOptions({
  name: "addMaterial"
});

const emits = defineEmits(["addDom"]);

const props = defineProps({
  id: {
    type: String,
    default: ""
  }
});

watch(
  () => props.id,
  (newVal: any) => {
    form.value = {
      materialCode: "",
      materialNameKeyword: ""
    };
    search();
  }
);

onMounted(() => {
  search();
});

const form = ref({
  materialCode: "",
  materialNameKeyword: ""
});

// 分页器功能
const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
});

const tableData = ref([]);

const dialogVisible = ref(false);

const search = () => {
  getMaterialTreeList(
    Object.assign(
      {
        size: pagination.size,
        current: pagination.current
      },
      { ...form.value }
    )
  ).then(res => {
    pagination.current = res.data.current;
    pagination.total = res.data.total;
    tableData.value = res.data.records;
  });
};

const choosedMaterial = (row: any) => {
  emits("addDom", row);
};

const beforeClose = (done: any) => {
  dialogVisible.value = false;
  form.value = {
    materialCode: "",
    materialNameKeyword: ""
  };
  done && done();
};

/**
 * 分页器改变事件
 * @param value 当前页
 * @param pageSize 每页大小
 */
const handleCurrentChange = (value?: number, pageSize?: number) => {
  pagination.current = value || 1;
  pagination.size = pageSize || 20;
  search();
};

// 开关弹窗
const toggleVisible = () => {
  dialogVisible.value = !dialogVisible.value;
};

defineExpose({
  toggleVisible
});
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="新增采购物料"
    width="800px"
    :before-close="beforeClose"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <div class="flex flex-row pt-[24px]">
      <el-form :model="form" inline>
        <el-form-item label="物料编码" prop="materialCode">
          <el-input v-model="form.materialCode" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="物料名称" prop="materialNameKeyword">
          <el-input v-model="form.materialNameKeyword" placeholder="请输入" />
        </el-form-item>
      </el-form>
      <el-button type="primary" @click="search">查找</el-button>
    </div>
    <el-table
      class="tableBox"
      :data="tableData"
      style="width: 100%; max-height: 400px"
    >
      <el-table-column
        prop="materialCode"
        label="物料编码"
        show-overflow-tooltip
        width="112px"
      />
      <el-table-column
        prop="materialName"
        label="物料名称"
        show-overflow-tooltip
        width="160px"
      />
      <el-table-column
        prop="materialSpecsName"
        label="规格"
        show-overflow-tooltip
        width="240px"
      />
      <el-table-column
        prop="materialType"
        label="物料类型"
        show-overflow-tooltip
        width="120px"
      />
      <el-table-column
        fixed="right"
        label="操作"
        align="left"
        min-width="104px"
      >
        <template #default="{ row }">
          <el-button type="primary" link @click="choosedMaterial(row)"
            >选中</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <div v-if="pagination.total > pagination.size" class="pagination">
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        class="el-pagination"
        background
        hide-on-single-page
        layout="prev, pager, next"
        :total="pagination.total"
        @change="handleCurrentChange"
      />
    </div>
  </el-dialog>
</template>
