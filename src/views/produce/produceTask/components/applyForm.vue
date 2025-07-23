<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";
import { getProduceTaskQueryCustomerCodeByName } from "@/api/produceTask";

const emits = defineEmits(["handleSearch"]);
const dateArea = ref([]);
let debounceNum = 0; // 防止上一个接口请求过慢覆写下一个接口返回的情况
let searchForm = ref({
  taskCode: "", // 生产计划编号
  planCode: "", // 生产任务单号
  customerCode: "", // 客户名称
  frontCreateTime: "", // 开始日期
  afterCreateTime: "" // 结束日期
});
const loading = ref(false);
const customerCodeList = ref([]);

let handleReset = () => {
  searchForm.value = {
    taskCode: "",
    planCode: "",
    customerCode: "",
    frontCreateTime: "",
    afterCreateTime: ""
  };
  emits("handleSearch");
};

// 日期更改
const dateChange = (value: []) => {
  if (!value) {
    searchForm.value.frontCreateTime = "";
    searchForm.value.afterCreateTime = "";
  } else {
    searchForm.value.frontCreateTime = dateArea.value[0];
    searchForm.value.afterCreateTime = dateArea.value[1];
  }
};

const addNewCostomer = () => {
  router.push("/produce/produceTaskAddDetail");
};

// 客户名称搜索
const remoteMethod = (query: string) => {
  debounceNum++;
  requestRemoteBranch(query, debounceNum);
};

// 客户名称搜索具体方法
const requestRemoteBranch = (query: string, num: number) => {
  if (query !== "") {
    loading.value = true;
    getProduceTaskQueryCustomerCodeByName({
      customerName: query
    })
      .then(res => {
        if (num !== debounceNum) return;
        customerCodeList.value = res.data || [];
      })
      .finally(() => {
        loading.value = false;
      });
  }
};

defineExpose({
  getForm: () => searchForm.value
});
</script>

<template>
  <header class="header flex-row w-full wrapper-form">
    <div class="header_left flex-1">
      <el-form class="form" :model="searchForm" inline label-width="100px">
        <div class="inline-flex mb-[16px]">
          <el-form-item label="生产计划编号" prop="planCode">
            <el-input v-model="searchForm.planCode" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="生产任务单号" prop="taskCode">
            <el-input v-model="searchForm.taskCode" placeholder="请输入" />
          </el-form-item>
        </div>
        <el-form-item label="客户名称" prop="customerCode">
          <el-select
            v-model="searchForm.customerCode"
            filterable
            placeholder="请输入"
            clearable
            remote
            :remote-method="remoteMethod"
            :loading="loading"
          >
            <el-option
              v-for="item in customerCodeList"
              :key="item.customerCode"
              :label="item.customerName"
              :value="item.customerCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="创建日期">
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
        <div class="inline-flex mb-[16px]">
          <el-button type="primary" @click="emits('handleSearch')"
            >查询</el-button
          >
          <el-button @click="handleReset">重置</el-button>
        </div>
      </el-form>
    </div>
    <div class="header_right">
      <el-button @click.prevent.stop="addNewCostomer"
        ><span>+ </span>&nbsp;新增</el-button
      >
    </div>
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
