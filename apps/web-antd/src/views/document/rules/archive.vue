<script setup lang="ts">
import RulePage from './RulePage.vue';

const fields = [
  { key: 'archivePathPattern', label: '归档路径模式' },
  { key: 'namingPattern', label: '命名模式' },
] as const;
</script>

<template>
  <RulePage rule-type="archive" title="归档规则" :fields="fields" />
</template>
