<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { getDictList } from "@/api/dict";

const IN_ROAD_TYPE = 2; // 在途丢失的类型值为2

const props = defineProps({
  isAdd: {
    default: false,
    type: Boolean
  },
  row: {
    default: () => ({}),
    type: Object
  },
  materialTypeList: {
    default: () => [],
    type: Array
  }
});
const emits = defineEmits(["save"]);
const visible = ref(false);
const tableData = ref([
  {
    stockAbnormalType: IN_ROAD_TYPE,
    abnormalNum: 0
  }
]);
const abnormalTypeList = ref([]);

const open = () => {
  visible.value = true;
};

const close = () => {
  visible.value = false;
};

const handleSave = () => {
  emits("save", tableData.value);
};

defineExpose({
  open,
  close
});

onMounted(() => {
  getDictList({ dictCode: "STOCK_ABNORMAL_TYPE" }).then(rsp => {
    abnormalTypeList.value = rsp.data || [];
  });
});
</script>
<template>
  <el-dialog
    v-model="visible"
    :title="props.isAdd ? '新增异动' : '历史异动详情'"
    width="640"
  >
    <el-form inline class="pt-[24px]">
      <el-row>
        <el-col :span="12">
          <el-form-item label="物料编码：">
            <span class="text">{{ props.row.materialCode }}123123213</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料名称：">
            <span class="text">{{ props.row.materialName }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="规格：">
            <span class="text">{{ props.row.materialSpecs }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="单位：">
            <span class="text">{{ props.row.unit }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="物料类型">
            <span class="text">{{
              props.materialTypeList.find(
                val => val.dictLabelValue == props.row.materialType
              )?.dictLabelName
            }}</span>
          </el-form-item>
        </el-col>
        <el-col v-if="props.isAdd" :span="12">
          <el-form-item label="当前在途数量">
            <span class="text">{{ props.row.transitNum }}</span>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-table
      :data="props.isAdd ? tableData : props.row?.stockAbnormalList || []"
      style="width: 100%"
      class="tableBox mb-[20px]"
    >
      <el-table-column prop="abnormalNum" label="库存异动">
        <template #default="scope">
          <el-input-number
            v-if="props.isAdd"
            v-model="scope.row.abnormalNum"
            :min="0"
            :controls="false"
            :max="props.row.transitNum"
            style="width: 100%"
          />
          <el-text v-else>{{ scope.row.abnormalNum }}</el-text>
        </template>
      </el-table-column>
      <el-table-column prop="stockAbnormalType" label="异动类型">
        <template #default="scope">
          <el-text>{{
            abnormalTypeList.find(
              val => val.dictLabelValue == scope.row.stockAbnormalType
            )?.dictLabelName
          }}</el-text>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div class="flex justify-end">
        <el-button v-if="props.isAdd" type="primary" @click="handleSave">
          保存
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
:deep(.el-form-item__label) {
  font-weight: normal;
}
.text {
  color: rgba(0, 0, 0, 0.9);
}
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
}
</style>
