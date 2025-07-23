<script setup lang="ts">
import { ref, onMounted } from "vue";
import router from "@/router";
import { useRoute } from "vue-router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { getWarehouseMap } from "@/api/warehouse";
import { getDictList } from "@/api/dict";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const formRef = ref(null);
const form = ref({
  warehouseCodeList: [], // 仓库范围
  strategyFlag: 1 // 自制/采购优先
});
const options = ref([]);

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.push("/plan/materialPlan");
};

onMounted(() => {
  getDictList({ dictCode: "WAREHOUSE_TYPE" }).then(res => {
    const list = res.data || [];
    // 后端接口奇葩要求：仓库类型 1原材料仓 2半成品仓 3售后仓 4不合格品仓 5车间仓，新增mrp仓库范围选择时传1和2
    getWarehouseMap({ warehouseTypes: [1, 2] }).then(res => {
      options.value = res.data.map(item => {
        const result = list.find(val => val.dictLabelValue == item.warehouseType);
        return {
          ...item,
          warehouseCode: result?.dictLabelValue,
          warehouseName: result?.dictLabelName
        };
      });
      const result = [];
      options.value.forEach(item => {
        if (item.warehouses) {
          item.warehouses.forEach(val => {
            result.push([item.warehouseCode, val.warehouseCode]);
          });
        }
      });
      form.value.warehouseCodeList = result;
    });
  });
});

defineExpose({
  getForm: () => {
    return form.value;
  }
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">计划参数信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" />&nbsp;返回</el-button
      >
    </div>
    <div class="flex flex-row items-center">
      <el-form ref="formRef" class="mb-[-16px]" :model="form" inline>
        <el-form-item label="仓库范围" prop="warehouseCodeList">
          <el-cascader
            v-model="form.warehouseCodeList"
            :options="options"
            :props="{
              multiple: true,
              value: 'warehouseCode',
              label: 'warehouseName',
              children: 'warehouses'
            }"
            collapse-tags
            collapse-tags-tooltip
            clearable
          />
        </el-form-item>
      </el-form>
      <div class="inline-flex items-center">
        <span class="text-[14px] text-[rgba(0,0,0,0.6)] mr-[24px]"
          >自制/采购优先</span
        >
        <el-radio-group v-model="form.strategyFlag">
          <el-radio :value="1" size="default">自制优先</el-radio>
          <el-radio :value="2" size="default">采购优先</el-radio>
        </el-radio-group>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.applyForm {
  overflow: hidden;
  .el-textarea {
    --el-textarea-height: 32px;
  }
  .error-tag {
    display: inline-flex;
    width: 17.5px;
    height: 17.5px;
    border-radius: 17.5px;
    background-color: #ed7b2f;
    color: #fff;
    font-size: 12px;
    align-items: center;
    justify-content: center;
    font-style: normal;
  }
  .tag {
    line-height: 36px;
    font-style: normal;
    font-size: 12px;
    color: rgba(0, 0, 0, 0.6);
  }
}
</style>
