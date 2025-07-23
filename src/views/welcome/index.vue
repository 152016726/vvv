<script setup lang="ts">
defineOptions({
  name: "Welcome"
});

const btnclick = () => {
  console.log(new Date().getTime());
};
</script>

<template>
  <div>
    <h1 class="title-wel">Pure-Admin-Thin（非国际化版本）</h1>
    <el-button v-debounce:500="btnclick" type="primary">点击我</el-button>
  </div>
</template>
<style lang="scss" scoped>
.title-wel {
  background: $main-color;
}
</style>
