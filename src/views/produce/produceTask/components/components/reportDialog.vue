<script lang="ts" setup>
import { ref, onMounted, watch } from "vue";
import { getDictList } from "@/api/dict";
import { getProduceTaskQueryReportHistoryList, getProduceTaskPageList, setProduceTaskProduceReport } from "@/api/produceTask";
import { storeToRefs } from "pinia";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { useMessage } from "@/hooks/useMessage";

defineOptions({ name: "reportDialog" });

const { createNotification } = useMessage();

const visible = ref(false);
const tableData = ref([]);
const recordData = ref<any>([]);
const boundTypeList = ref([]);
const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);

const props = defineProps({
  data: {
    type: Object,
    default: () => {}
  }
});

watch(visible, () => {
  if (visible.value) {
    getProduceTaskQueryReportHistoryList({
      taskCode: props.data.taskCode
    }).then(res => {
      recordData.value = res.data || [];
    });
    getProduceTaskPageList({
      size: 100,
      current: 1,
      taskCode: props.data.taskCode
    }).then(res => {
      tableData.value = res.data.records || [];
    });
  }
});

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

// 一键填充
const setFill = () => {
  tableData.value.forEach(item => {
    item.num = item.unFinishNum;
  });
};

// 确认报工
const handleSubmit = () => {
  const result = {};
  tableData.value.forEach(item => {
    result[item.id] = item.num || 0;
  });
  setProduceTaskProduceReport({
    taskId: props.data.id,
    taskCode: props.data.taskCode,
    reportNumMap: result,
    // createBy:
  }).then(() => {
    createNotification({
      message: "生产报工成功",
      type: "success"
    });
    close();
  });
};

defineExpose({ open, close });
</script>
<template>
  <el-dialog
    v-model="visible"
    title="生产报工"
    :width="recordData.length > 0 ? '1264px' : '920px'"
    class="report-dialog"
  >
    <div class="flex">
      <div
        class="table-container pt-[24px]"
        :class="{
          'pr-[32px]': recordData.length > 0,
          nonBorder: recordData.length === 0
        }"
      >
        <el-table :data="tableData" class="table-box mb-[24px]" height="462px">
          <el-table-column type="index" label="序号" width="80px" />
          <el-table-column
            prop="deliverCode"
            label="交付订单号"
            width="184px"
          />
          <el-table-column prop="customerName" label="客户名称" width="136px" />
          <el-table-column prop="materialCode" label="物料编码" width="112px" />
          <el-table-column prop="materialName" label="物料名称" width="104px" />
          <el-table-column prop="materialSpecs" label="物料规格" width="184px" />
          <el-table-column
            label="物料类型"
            prop="materialType"
            min-width="104px"
            show-overflow-tooltip
          >
            <template #default="scope">
              <el-text>{{
                materialTypeList.find(
                  val => val.dictLabelValue == scope.row.materialType
                )?.dictLabelName
              }}</el-text>
            </template>
          </el-table-column>
          <el-table-column prop="bomVersion" label="BOM版本" width="112px" />
          <el-table-column prop="itemNum" label="计划生产数量" width="136px" />
          <el-table-column prop="finishNum" label="已报工数量" width="120px" />
          <el-table-column prop="unFinishNum" label="未报工数量" width="120px" />
          <el-table-column prop="num" min-width="136px">
            <template #header>
              <span>本次报工数量</span><br />
              (<el-button type="primary" link @click="setFill"
                >一键填充</el-button
              >)
            </template>
            <template #default="{ row }">
              <el-input-number
                v-model="row.num"
                placeholder="请输入"
                :controls="false"
                :min="0"
                :max="row.unFinishNum"
              />
            </template>
          </el-table-column>
        </el-table>
        <div class="flex justify-end mb-[16px]">
          <div>
            <el-button type="primary" @click="handleSubmit">确定</el-button>
            <el-button class="cancel-btn" @click="close">取消</el-button>
          </div>
        </div>
      </div>
      <div
        v-if="recordData.length > 0"
        class="history-record flex-1 pt-[24px] pl-[16px]"
      >
        <p class="text-[#000000] font-bold text-[16px] leading-[18px] title">
          历史报工记录
        </p>
        <div
          v-for="(item, index) in recordData"
          :key="item.id"
          class="pl-[12px]"
        >
          <div
            class="pt-[8px] pb-[4px] pl-[19px]"
            :class="{ first: index === 0, 'top-col': index > 0 }"
          >
            <div
              class="flex flex-row items-center text-[rgba(0,0,0, 0.6)] leading-[19px]"
            >
              <span class="mr-[24px] w-[140px]">{{ item.createTime }}</span>
              <span class="w-[102px] tail">{{ item.createUser }}</span>
            </div>
          </div>
          <div
            v-for="(val, i) in item.contentVOList"
            :key="i"
            class="borderd pt-[4px] pl-[19px] pb-[8px]"
          >
            <div
              class="pl-[8px] pt-[8px] pr-[8px] pb-[8px] bg-[#F3F3F3] rounded-[4px]"
            >
              <div class="flex flex-row leading-[22px] mb-[8px] w-[100%]">
                <span class="text-[rgba(0,0,0, 0.9)] mr-[8px] w-[100px] tail">{{
                  val.customerName
                }}</span>
                <span class="text-[rgba(0,0,0, 0.9)] w-[150px] tail">{{
                  val.deliverCode
                }}</span>
              </div>
              <div
                v-for="(val2, i2) in val.content"
                :key="i2"
                class="flex flex-row leading-[22px] w-[100%]"
                :class="{ 'mb-[8px]': i2 !== val.content.length - 1 }"
              >
                <span class="text-[rgba(0,0,0, 0.9)]">{{
                  val2.materialName
                }}</span>
                <span class="text-[rgba(0,0,0, 0.9)]">x{{ val2.num }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>
<style lang="scss" scoped>
.table-container {
  border-right: 1px solid #eeeeee;
  &.nonBorder {
    border-right: none;
  }
  .table-box {
    border: 1px solid #e7e7e7;
    width: 880px;
  }
  .cancel-btn {
    background-color: #e7e7e7;
    color: #000000;
  }
  :deep(.el-table th.el-table__cell) {
    padding: 0;
  }
}
.history-record {
  height: 462px;
  display: inline-block;
  .title {
    margin-bottom: 8px;
  }
  .borderd {
    border-left: 1px solid $main-color;
  }
  .top-col {
    position: relative;
    &::before {
      position: absolute;
      top: 50%;
      left: 0;
      transform: translate(-50%, -50%);
      width: 8px;
      height: 8px;
      content: "";
      display: block;
      background-color: $main-color;
      border-radius: 50%;
    }
    &::after {
      position: absolute;
      top: 50%;
      left: 0;
      transform: translate(-50%, -50%);
      width: 4px;
      height: 4px;
      content: "";
      display: block;
      background-color: #fff;
      border-radius: 50%;
    }
  }
  .first {
    position: relative;
    &::before {
      position: absolute;
      top: 50%;
      left: 0px;
      transform: translate(-50%, -50%);
      width: 8px;
      height: 8px;
      content: "";
      display: block;
      background-color: $main-color;
      border-radius: 50%;
    }
  }
  .tail {
    text-overflow: ellipsis;
    overflow: hidden;
    word-break: break-all;
    white-space: nowrap;
  }
}
</style>
<style lang="scss">
.report-dialog {
  padding-bottom: 0;
}
</style>
