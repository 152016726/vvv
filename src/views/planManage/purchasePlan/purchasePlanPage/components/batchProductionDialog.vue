<script setup lang="ts">
import { ref, reactive, nextTick, watch } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
import { mul, sub } from "@/utils/caculate";
import { getPurchasePlanDetailBatchConvertProduce } from "@/api/purchasePlan";
import { getProducePlanDetailBatchConvertPurchase } from "@/api/producePlan";
import { useMessage } from "@/hooks/useMessage";

const systemStore = useSystemStoreWithOut();
const { materialTypeList } = storeToRefs(systemStore);
const props = defineProps({
  materialList: {
    type: Array,
    default: () => []
  },
  isPurchase: {
    type: Boolean,
    default: true
  }
});

const dialogVisible = ref(false);
const tableData = ref([]);
const originMaterialList = ref([]);
const tableRef = ref<HTMLTableElement | null>(null);
const emits = defineEmits(["submit"]);
const formRef = ref(null);
const { createNotification, createSuccessModal, createErrorModal } =
  useMessage();

watch(dialogVisible, val => {
  if (val) {
    originMaterialList.value = props.materialList.map((item: any) => {
      item.num = 0;
      return item;
    });
    initData();
  }
});

// 分页器功能
const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
});

const handleSave = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        let rsp = null;
        if (props.isPurchase) {
          // 批量转生产
          rsp = await getPurchasePlanDetailBatchConvertProduce({
            planCode: tableData.value[0].planCode,
            items: tableData.value.map(item => {
              return {
                id: item.id,
                convertProduceNum: item.num
              };
            })
          });
        } else {
          // 批量转采购
          rsp = await getProducePlanDetailBatchConvertPurchase({
            planCode: tableData.value[0].planCode,
            items: tableData.value.map(item => {
              return {
                id: item.id,
                convertPurchaseNum: item.num
              };
            })
          });
        }
        dialogVisible.value = false;
        createSuccessModal({
          title: "提示",
          message: rsp.msg
        });
        emits("submit");
      } catch (err) {
        createErrorModal({
          title: "提示",
          message: err.msg
        });
      }
    } else {
      createNotification({
        message: "已勾选的规格物料信息未填写有效的转生产数量",
        type: "error"
      });
    }
  });
};

const handleCancel = () => {
  dialogVisible.value = false;
};

// 初始化数据
const initData = () => {
  if (originMaterialList.value.length <= pagination.size) {
    tableData.value = [...originMaterialList.value];
  } else {
    const res = originMaterialList.value.slice(
      mul(sub(pagination.current, 1), pagination.size),
      mul(pagination.current, pagination.size)
    );
    tableData.value = res;
  }
  // el-table回到置顶位置
  nextTick(() => {
    tableRef.value.setScrollTop(0);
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

const rulesItem = ref({
  required: true,
  validator: (rule: any, value: any, callback: any) => {
    if (!value) {
      callback(new Error(""));
    } else {
      callback();
    }
  },
  trigger: "blur"
});

defineExpose({
  open: () => {
    dialogVisible.value = true;
  },
  close: () => {
    dialogVisible.value = false;
  }
});
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="批量转生产"
    width="1016px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <div class="materialDialog pt-[24px] pl-[16px] pr-[16px]">
      <el-form ref="formRef" :model="tableData" inline>
        <el-table
          ref="tableRef"
          :data="tableData"
          class="tableBox"
          height="462px"
          style="width: 100%"
        >
          <el-table-column type="index" label="序号" width="80px">
            <template #default="{ $index }">
              {{ (pagination.current - 1) * pagination.size + $index + 1 }}
            </template>
          </el-table-column>
          <el-table-column
            prop="materialCode"
            label="物料编码"
            width="112px"
            show-overflow-tooltip
          />
          <el-table-column
            prop="materialName"
            label="物料名称"
            width="104px"
            show-overflow-tooltip
          />
          <el-table-column
            prop="materialSpecs"
            label="物料规格"
            width="184px"
            show-overflow-tooltip
          />
          <el-table-column
            prop="unit"
            label="单位"
            width="80px"
            show-overflow-tooltip
          />
          <el-table-column prop="boundType" label="物料类型" width="104px">
            <template #default="scope">
              <el-text>{{
                materialTypeList.find(
                  val => val.dictLabelValue == scope.row.materialType
                )?.dictLabelName
              }}</el-text>
            </template>
          </el-table-column>
          <el-table-column
            prop="planNum"
            label="实际计划数量"
            width="136px"
            show-overflow-tooltip
          />
          <el-table-column prop="num" label="本次转采购数量" width="152px">
            <template #default="{ row, $index }">
              <el-form-item :prop="`[${$index}].num`" :rules="rulesItem">
                <el-input-number
                  v-model="row.num"
                  placeholder="请输入"
                  :controls="false"
                  :min="0"
                  :max="row.planNum"
                />
              </el-form-item>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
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
        <el-button type="primary" @click="handleSave">确定</el-button>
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
.tableBox {
  .el-input {
    --el-input-width: 100% !important;
  }
  .el-form-item {
    margin-bottom: 0;
    margin-right: 0;
  }
}
</style>
