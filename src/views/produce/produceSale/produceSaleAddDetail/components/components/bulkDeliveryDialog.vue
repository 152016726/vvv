<script setup lang="ts">
import { ref } from "vue";
import { useSystemStoreWithOut } from "@/store/modules/system";
import { storeToRefs } from "pinia";
const systemStore = useSystemStoreWithOut();
const { warehouseList } = storeToRefs(systemStore);

const emits = defineEmits(["setCode"]);

const form = ref({
  warehouseCode: ""
});
const visible = ref(false);
const formRef = ref(null);
const rules = ref({
  warehouseCode: [
    { required: true, message: "请选择目标仓库", trigger: "blur" }
  ]
});

const toggleVisible = () => {
  visible.value = !visible.value;
};

const handleSave = () => {
  formRef.value.validate(valid => {
    if (valid) {
      emits("setCode", form.value);
      toggleVisible();
    }
  });
};

const handleCancel = () => {
  toggleVisible();
};

defineExpose({ toggleVisible: toggleVisible });
</script>

<template>
  <el-dialog
    v-model="visible"
    title="批量填充仓库"
    class="addMaterial"
    width="437"
    align-center
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      class="flex flex-row pl-[32px] pr-[32px] pt-[24px] mb-[-16px]"
    >
      <el-form-item label="出库仓库" prop="warehouseCode">
        <el-select
          v-model="form.warehouseCode"
          placeholder="请选择仓库"
          clearable
        >
          <el-option
            v-for="(item, index) in warehouseList"
            :key="index"
            :value="item.warehouseCode"
            :label="item.warehouseName"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="flex flex-row justify-end pt-[24px] pr-[16px] pl-[16px]">
        <el-button type="primary" @click="handleSave">确认</el-button>
        <el-button @click="handleCancel">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss"></style>
