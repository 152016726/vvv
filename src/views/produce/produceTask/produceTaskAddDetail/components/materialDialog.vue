<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { getProduceTaskQueryPageLowerMaterialStock } from "@/api/produceTask";
import { setWarehouseList } from "@/api/warehouse";
import { setProduceTaskQueryMaterialInfo } from "@/api/produceTask";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);
const props = defineProps({
  row: {
    type: Object,
    default: () => {}
  }
});

const dialogVisible = ref(false);
const tableData = ref([]);
const warehouseList = ref([]);
const materialInfoList = ref([]);
const emits = defineEmits(["submit"]);

// 分页器功能
const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
});

const form = ref({
  warehouseCode: "", // 仓库
  lowerMaterialCode: "", // 物料编码
  lowerMaterialNameCode: "" // 物料名称
});

const handleSave = () => {
  dialogVisible.value = false;
  emits("submit");
};

const handleCancel = () => {
  dialogVisible.value = false;
};

// 初始化数据
const initData = () => {
  getProduceTaskQueryPageLowerMaterialStock(
    Object.assign(
      {
        size: pagination.size, // 每页条数
        current: pagination.current, // 当前页
        planCode: props.row.planCode, // 任务编码
        deliverCode: props.row.deliverCode, // 交付订单编码
        materialCode: props.row.materialCode, // 物料编码
        materialSpecsId: props.row.materialSpecsId // 物料规格ID
      },
      { ...form.value }
    )
  ).then(res => {
    pagination.current = res.data?.current;
    pagination.total = res.data?.total;
    tableData.value = res.data?.records || [];
  });
};

/**
 * 分页器改变事件
 * @param value 当前页
 * @param pageSize 每页大小
 */
const handleCurrentChange = (value?: number, pageSize?: number) => {
  pagination.current = value || 1;
  pagination.size = pageSize || 20;
  initData();
};

// 搜索
const handleSearch = () => {
  initData();
};

// 重置
const handleReset = () => {
  form.value = {
    warehouseCode: "", // 仓库
    lowerMaterialCode: "", // 物料编码
    lowerMaterialNameCode: "" // 物料名称
  };
  initData();
};

// 获取仓库列表（后端还未提供参数来筛选获得的仓库都为原材料仓）
const getWarehouseList = () => {
  setWarehouseList({
    warehouseType: 1 // 仓库类型：1原材料仓
  }).then(rsp => {
    warehouseList.value = rsp.data || [];
    if (rsp.data.length) {
      // 默认第一个仓库
      form.value.warehouseCode = rsp.data[0].warehouseCode;
    }
  });
};

// 物料名称List获取
const getQueryMaterialInfo = () => {
  setProduceTaskQueryMaterialInfo({
    planCode: props.row.planCode,
    materialCode: props.row.materialCode,
    deliverCode: props.row.deliverCode,
    materialSpecsId: props.row.materialSpecsId
  }).then(res => {
    materialInfoList.value = res.data || [];
  });
};

onMounted(() => {
  getWarehouseList();
});

defineExpose({
  open: () => {
    dialogVisible.value = true;
    getQueryMaterialInfo();
    initData();
  },
  close: () => {
    dialogVisible.value = false;
  }
});
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="下级物料库存查询"
    width="1080px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <div class="materialDialog pt-[24px] pl-[16px] pr-[16px]">
      <el-form ref="formRef" class="pr-[30px]] mb-[-8px]" :model="form" inline>
        <div class="mb-[-8px]">
          <el-form-item label="物料编码：" prop="materialCode">
            {{ props.row.materialCode }}
          </el-form-item>
          <el-form-item label="物料名称：" prop="materialName">
            {{ props.row.materialName }}
          </el-form-item>
          <el-form-item label="物料规格：" prop="materialSpecs">
            {{ props.row.materialSpecs }}
          </el-form-item>
          <el-form-item label="需求数量：">1</el-form-item>
        </div>
        <el-form-item prop="materialType">
          <el-select v-model="form.warehouseCode" placeholder="请选择">
            <el-option
              v-for="item in warehouseList"
              :key="item.warehouseCode"
              :label="item.warehouseName"
              :value="item.warehouseCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="物料编码" prop="lowerMaterialCode">
          <el-input
            v-model="form.lowerMaterialCode"
            placeholder="请输入"
            clearable
          />
        </el-form-item>
        <el-form-item label="物料名称" prop="lowerMaterialNameCode">
          <el-select
            v-model="form.lowerMaterialNameCode"
            placeholder="请选择"
            clearable
          >
            <el-option
              v-for="item in materialInfoList"
              :key="item.materialCode"
              :label="item.materialName"
              :value="item.materialCode"
            />
          </el-select>
        </el-form-item>
        <div class="inline-flex mb-[16px]">
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </el-form>
      <el-table
        :data="tableData"
        class="tableBox"
        height="462px"
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="80px" />
        <el-table-column
          prop="materialCode"
          label="物料编码"
          width="160px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="materialName"
          label="物料名称"
          width="248px"
          show-overflow-tooltip
        />
        <el-table-column
          prop="materialSpecs"
          label="物料规格"
          width="160px"
          show-overflow-tooltip
        />
        <el-table-column prop="boundType" label="物料类型" width="160px">
          <template #default="scope">
            <el-text>{{
              materialTypeList.find(
                val => val.dictLabelValue == scope.row.materialType
              )?.dictLabelName
            }}</el-text>
          </template>
        </el-table-column>
        <el-table-column
          prop="num"
          label="需求数量"
          width="104px"
          show-overflow-tooltip
        />
        <el-table-column prop="num" label="可用库存" />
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
    <template #footer>
      <div class="flex flex-row justify-end pt-[24px] pr-[16px] pl-[16px]">
        <el-button type="primary" @click="handleSave">确认</el-button>
        <el-button @click="handleCancel">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
.materialDialog {
  :deep(.el-form-item__label) {
    color: rgba(0, 0, 0, 0.6);
    font-size: 14px;
    font-weight: 500;
  }
  :deep(.el-form-item__content) {
    color: rgba(0, 0, 0, 0.9);
  }
}
</style>