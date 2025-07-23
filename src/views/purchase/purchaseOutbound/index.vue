<script setup lang="ts">
import { ref, onMounted, reactive } from "vue";
import applyForm from "./components/applyForm.vue";
import PageWrapper from "@/components/Wrapper";
import { PAGINATIONFOOT } from "@/utils/staticData";
import { getPurchaseOutboundPageList } from "@/api/purchase";
import router from "@/router";
import { getDictList } from "@/api/dict";

defineOptions({
  name: "purchaseOutbound"
});

const tableHeight = ref(0);
const pageWrapperRef = ref(null);
const applyFormRef = ref(null);
const boundTypeList = ref<[]>([]);

onMounted(() => {
  initData();
  pageWrapperRef.value.initData();
});

let tableData = ref<[]>([
  // 依次补充其他数据项，这里省略部分，可按格式完整补充
]);

// 分页器功能
/**
 * 分页器配置
 */
const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
});

const initData = () => {
  getPurchaseOutboundPageList(
    Object.assign(
      {
        size: pagination.size,
        current: pagination.current
      },
      { ...applyFormRef.value.getForm() }
    )
  ).then(res => {
    pagination.current = res.data.current;
    pagination.total = res.data.total;
    tableData.value = res.data.records;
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

const goToDetail = (id: number) => {
  router.push({
    name: "purchaseOutboundPage",
    query: { id }
  });
};
const getInboundTypeList = () => {
  getDictList({ dictCode: "BOUND_TYPE" }).then((res: any) => {
    boundTypeList.value = res.data || [];
  });
};

onMounted(() => {
  getInboundTypeList();
});

</script>

<template>
  <div class="main_box">
    <PageWrapper ref="pageWrapperRef" v-model:height="tableHeight">
      <template #header>
        <applyForm ref="applyFormRef" @handle-search="handleCurrentChange" />
      </template>
      <template #content>
        <div class="main">
          <el-table
            :data="tableData"
            class="tableBox"
            style="width: 100%"
            :height="
              tableHeight -
              (pagination.total > pagination.size ? PAGINATIONFOOT : 0)
            "
          >
            <el-table-column type="index" label="序号" min-width="88px" />
            <el-table-column
              prop="outboundCode"
              label="退供出库单号"
              min-width="184px"
              show-overflow-tooltip
            />
            <el-table-column
              prop="purchaseOrderCode"
              label="采购订单号"
              width="184px"
              show-overflow-tooltip
            />
            <el-table-column
              prop="supplierName"
              label="供应商"
              min-width="240px"
              show-overflow-tooltip
            />
            <el-table-column
              prop="inboundType"
              label="退货类型"
              min-width="136px"
              show-overflow-tooltip
            >
              <template #default="{ row }">
                {{
                  boundTypeList.find(
                    item => item.dictLabelValue == row.outboundType
                  )?.dictLabelName
                }}
              </template>
            </el-table-column>
            <el-table-column
              prop="warehouseName"
              label="出库仓库"
              min-width="152px"
              show-overflow-tooltip
            />
            <el-table-column
              prop="num"
              label="出库数量"
              min-width="104px"
              show-overflow-tooltip
            />
            <el-table-column
              prop="createName"
              label="创建人"
              min-width="120px"
              show-overflow-tooltip
            />
            <el-table-column
              prop="createTime"
              label="入库时间"
              min-width="200px"
              show-overflow-tooltip
            />
            <el-table-column
              prop="memo"
              label="备注"
              min-width="200px"
              show-overflow-tooltip
            />
            <el-table-column
              label="操作"
              fixed="right"
              min-width="80px"
              show-overflow-tooltip
            >
              <template #default="{ row }">
                <el-button type="primary" link @click="goToDetail(row.id)"
                  >详情</el-button
                >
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
    </PageWrapper>
  </div>
</template>

<style lang="scss" scoped>
.form {
  .form_col {
    display: flex;
    flex-direction: column;
  }
}

.titleText {
  font-size: 16px;
  font-weight: 700;
  color: #282828;
}
</style>
