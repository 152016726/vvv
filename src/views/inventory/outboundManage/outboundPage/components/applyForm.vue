<script setup lang="ts">
import { ref } from "vue";
import router from "@/router";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { useRoute } from "vue-router";
import { getDictList } from "@/api/dict";

const multiTagsStore = useMultiTagsStoreHook();
const route = useRoute();
const outboundTypeList = ref([]);

let form = ref({
  outboundType: "",
  materialName: "",
  materialSpecs: "",
  warehouseName: "",
  outboundCode: "",
  relateOrderCode: "",
  createName: "",
  createTime: "",
  memo: ""
});

const getOutboundTypeList = async () => {
  const res = await getDictList({ dictCode: "OUTBOUND_TYPE" });
  outboundTypeList.value = res.data || [];
};
getOutboundTypeList();

const goBack = () => {
  multiTagsStore.handleTags("splice", route.path);
  router.back();
};

defineExpose({
  getForm: () => form.value,
  setForm: (data: any) => {
    form.value = data;
  }
});
</script>

<template>
  <div class="applyForm">
    <div class="flex items-center justify-between flex-row pb-[16px]">
      <p class="text-[16px] font-bold">出库管理信息</p>
      <el-button @click="goBack"
        ><svg-icon name="rollback" size="16" /> 返回</el-button
      >
    </div>
    <el-descriptions class="pr-[80px] mb-[-12px]">
      <el-descriptions-item label="出库类型：">
        {{
          outboundTypeList.find(item => item.dictLabelValue == form.outboundType)
            ?.dictLabelName
        }}
      </el-descriptions-item>
      <el-descriptions-item label="出库仓库名称：">
        {{ form.warehouseName }}
      </el-descriptions-item>
      <el-descriptions-item label="出库单编号：">
        {{ form.outboundCode }}
      </el-descriptions-item>
      <el-descriptions-item label="关联单据号：">
        {{ form.relateOrderCode }}
      </el-descriptions-item>
      <el-descriptions-item label="操作人：">
        {{ form.createName }}
      </el-descriptions-item>
      <el-descriptions-item label="出库时间：">
        {{ form.createTime }}
      </el-descriptions-item>
      <el-descriptions-item label="备注：">
        {{ form.memo }}
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<style scoped lang="scss">
.applyForm {
  overflow: hidden;
}
</style>
