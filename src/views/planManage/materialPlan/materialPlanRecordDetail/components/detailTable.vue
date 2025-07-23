<script setup lang="ts">
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { ref, watch, reactive } from "vue";
import { getProducePlanDetailPageList } from "@/api/producePlan";
import { getPurchasePlanDetailPageList } from "@/api/purchasePlan";
import { getMrpResultPageList } from "@/api/mrp";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);
const ITEM_TAB = 1; // 全部
const PRODUCE_PLAN_TAB = 2; // 生产计划
const PURCHASE_PLAN_TAB = 3; // 采购计划

const props = defineProps({
  tableHeight: {
    type: Number,
    default: 0
  },
  tableData: {
    // 全部
    type: Array,
    default: () => []
  },
  mrpCode: {
    // 物料需求计划编码
    type: String,
    default: ""
  },
  batchCodeList: {
    // 交付批次号列表
    type: Array,
    default: () => []
  },
  producePlanCode: {
    // 生产计划单号
    type: String,
    default: ""
  },
  purchasePlanCode: {
    // 采购计划单号
    type: String,
    default: ""
  }
});

const emits = defineEmits(["setTotalData"]);

const tab = ref(ITEM_TAB);
const batchCode = ref("");
const dataList = ref([]);
const itemList = ref([]);
const purchasePlanList = ref([]);
const producePlanList = ref([]);
const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
});
watch(tab, newVal => {
  switch (newVal) {
    case ITEM_TAB:
      if (itemList.value.length === 0) {
        handleCurrentChange();
      } else {
        dataList.value = itemList.value;
      }
      break;
    case PRODUCE_PLAN_TAB:
      if (producePlanList.value.length === 0) {
        handleCurrentChange();
      } else {
        dataList.value = producePlanList.value;
      }
      break;
    case PURCHASE_PLAN_TAB:
      if (purchasePlanList.value.length === 0) {
        handleCurrentChange();
      } else {
        dataList.value = purchasePlanList.value;
      }
      break;
  }
});

watch(
  () => props.mrpCode,
  () => {
    handleSearch();
  }
);

watch(dataList, newVal => {
  emits("setTotalData", newVal);
});

// 初始化全部结果列表
const initResultList = () => {
  getMrpResultPageList({
    current: pagination.current,
    size: pagination.size,
    mrpCode: props.mrpCode,
    batchCode: batchCode.value
  }).then(rsp => {
    pagination.current = rsp.data?.current;
    pagination.total = rsp.data?.total;
    itemList.value = rsp.data?.records || [];
    dataList.value = itemList.value;
  });
};

// 初始化采购计划列表
const initPurchasePlanList = () => {
  getPurchasePlanDetailPageList({
    mrpCode: props.mrpCode,
    batchCode: batchCode.value,
    current: pagination.current,
    size: pagination.size
  }).then((rsp: any) => {
    pagination.current = rsp.data?.current;
    pagination.total = rsp.data?.total;
    purchasePlanList.value = rsp.data?.records || [];
    dataList.value = purchasePlanList.value;
  });
};

// 初始化生产计划列表
const initProducePlanList = () => {
  getProducePlanDetailPageList({
    mrpCode: props.mrpCode,
    batchCode: batchCode.value,
    current: pagination.current,
    size: pagination.size
  }).then((rsp: any) => {
    pagination.current = rsp.data?.current;
    pagination.total = rsp.data?.total;
    producePlanList.value = rsp.data?.records || [];
    dataList.value = producePlanList.value;
  });
};

const handleSearch = () => {
  switch (tab.value) {
    case ITEM_TAB:
      initResultList();
      break;
    case PRODUCE_PLAN_TAB:
      initProducePlanList();
      break;
    case PURCHASE_PLAN_TAB:
      initPurchasePlanList();
      break;
  }
};

const handleReset = () => {
  batchCode.value = "";
  handleSearch();
};

/**
 * 分页器改变事件
 * @param value 当前页
 * @param pageSize 每页大小
 */
const handleCurrentChange = (value?: number, pageSize?: number) => {
  pagination.current = value || 1;
  pagination.size = pageSize || 20;
  handleSearch();
};
</script>

<template>
  <div>
    <div class="flex flex-row justify-between pb-[16px] pt-[24px]">
      <p class="text-[16px] font-bold">执行结果明细</p>
    </div>
    <el-radio-group v-model="tab">
      <el-radio-button :value="ITEM_TAB">全部</el-radio-button>
      <el-radio-button :value="PRODUCE_PLAN_TAB">生产计划</el-radio-button>
      <el-radio-button :value="PURCHASE_PLAN_TAB">采购计划</el-radio-button>
    </el-radio-group>
    <div class="flex flex-row items-center pt-[16px] pb-[8px]">
      <div class="flex flex-row items-center mr-[16px]">
        <span class="text-[14px] text-[rgba(0,0,0,0.6)] mr-[8px]"
          >交付批次号</span
        >
        <el-select
          v-model="batchCode"
          class="mr-[16px]"
          placeholder="请选择交付批次号"
          clearable
        >
          <el-option
            v-for="item in batchCodeList"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
      <div
        v-if="[PRODUCE_PLAN_TAB, PURCHASE_PLAN_TAB].includes(tab)"
        class="flex flex-row items-center"
      >
        <span class="text-[14px] text-[rgba(0,0,0,0.6)] mr-[8px]"
          >生产计划单号</span
        >
        <el-input
          :value="
            tab === PRODUCE_PLAN_TAB
              ? props.producePlanCode
              : props.purchasePlanCode
          "
          disabled
          placeholder=""
        />
      </div>
    </div>
    <el-table
      class="tableBox"
      :data="dataList"
      style="width: 100%"
      :height="tableHeight - 154"
    >
      <el-table-column type="index" label="序号" min-width="80px" />
      <el-table-column
        prop="batchCode"
        label="交付批次号"
        min-width="160px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="deliverCode"
        label="交付订单号"
        min-width="160px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="customerCode"
        label="客户编号"
        min-width="112px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="customerName"
        label="客户姓名"
        min-width="104px"
        show-overflow-tooltip
      />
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
      <el-table-column
        prop="materialCode"
        label="物料编码"
        min-width="112px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialName"
        label="物料名称"
        min-width="112px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialSpecs"
        label="物料规格"
        min-width="168px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="unit"
        label="单位"
        min-width="80px"
        show-overflow-tooltip
      />
      <el-table-column
        :prop="tab === ITEM_TAB ? 'num' : 'planNum'"
        label="计划需求数量"
        min-width="136px"
        show-overflow-tooltip
      />
      <el-table-column
        prop="produceFlag"
        label="是否自制"
        min-width="104px"
        show-overflow-tooltip
      >
        <template #default="scope">
          <el-text>{{ scope.row.produceFlag === 1 ? "是" : "否" }}</el-text>
        </template>
      </el-table-column>
      <el-table-column
        prop="purchaseFlag"
        label="是否采购"
        min-width="104px"
        show-overflow-tooltip
      >
        <template #default="scope">
          <el-text>{{ scope.row.purchaseFlag === 1 ? "是" : "否" }}</el-text>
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
  </div>
</template>
<style lang="scss" scoped>
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
}
</style>
