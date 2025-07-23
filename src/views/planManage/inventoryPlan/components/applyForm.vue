<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import addDialog from "./components/addDialog.vue";

const props = defineProps(["statusList", "planTypeList"]);

const emits = defineEmits(["handleSearch"]);
let searchForm = ref({
  planCode: "",
  status: "",
  beginDate: "",
  endDate: ""
});
const dateArea = ref([]);
const addDialogVisible = ref(false);

let handleReset = () => {
  searchForm.value = {
    planCode: "",
    status: "",
    beginDate: "",
    endDate: ""
  };
  emits("handleSearch");
};

// 日期更改
const dateChange = (value: []) => {
  if (!value) {
    searchForm.value.beginDate = "";
    searchForm.value.endDate = "";
  } else {
    searchForm.value.beginDate = dateArea.value[0];
    searchForm.value.endDate = dateArea.value[1];
  }
};

const addNewCostomer = () => {
  addDialogVisible.value = true;
};

defineExpose({
  getForm: () => searchForm.value
});
</script>

<template>
  <header class="header flex-row w-full wrapper-form">
    <div class="header_left flex-1">
      <el-form class="form" :model="searchForm" inline>
        <div class="inline-flex mb-[16px]">
          <el-form-item label="计划单号" prop="planCode	">
            <el-input v-model="searchForm.planCode" placeholder="请输入" />
          </el-form-item>
        </div>
        <el-form-item label="计划状态" prop="status">
          <el-select v-model="searchForm.status" placeholder="请选择">
            <el-option
              v-for="item in props.statusList"
              :key="item.dictLabelValue"
              :label="item.dictLabelName"
              :value="item.dictLabelValue"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间" prop="beginDate">
          <el-date-picker
            v-model="dateArea"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="dateChange"
          />
        </el-form-item>
        <el-button type="primary" @click="emits('handleSearch')"
          >查询</el-button
        >
        <el-button @click="handleReset">重置</el-button>
      </el-form>
    </div>
    <div class="header_right">
      <el-button @click.prevent.stop="addNewCostomer"
        ><span>+ </span>&nbsp;新增</el-button
      >
    </div>
    <addDialog
      v-model:visible="addDialogVisible"
      :planTypeList="props.planTypeList"
    />
  </header>
</template>

<style scoped lang="scss">
.header {
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-start;

  .header_left {
    display: flex;
    align-items: center;
    height: 100%;

    .form {
      width: 100%;
      :deep(.el-form-item) {
        margin-bottom: 0;
      }
    }
  }

  .header_right {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: flex-end;
    height: 100%;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }
}
</style>
