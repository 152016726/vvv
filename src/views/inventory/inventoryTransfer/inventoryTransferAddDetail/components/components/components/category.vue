<script lang="ts" setup>
import { ref } from "vue"

</script>
<template>
<el-scrollbar class="scroller w-[200px] rounded-[4px] border border-[#E6E6E6] border-solid bg-[#ffffff] pr-[16px] pl-[16px]">
    <p class="text-[14px] pt-[14px] pb-[14px] font-text">全部</p>
</el-scrollbar>
</template>
<style lang="scss" scoped>
    .scroller {
        height: auto;
        .font-text {
            color: rgba(0, 0, 0, 0.6);
        }
    }
</style>