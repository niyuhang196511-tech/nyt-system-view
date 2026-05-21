<script setup lang="ts">
import RulePage from './RulePage.vue';

const fields = [
  { key: 'code', label: '规则编码' },
  { key: 'pattern', label: '编号模式' },
  { component: 'number', key: 'currentSeq', label: '当前序号' },
  { component: 'number', key: 'step', label: '递增步长' },
  { component: 'number', key: 'seqLength', label: '序号补零长度' },
  {
    component: 'select',
    key: 'resetCycle',
    label: '重置周期',
    options: [
      { label: '每日', value: 'DAILY' },
      { label: '每月', value: 'MONTHLY' },
      { label: '每年', value: 'YEARLY' },
      { label: '不重置', value: 'NEVER' },
    ],
  },
  { key: 'groupPattern', label: '分组模式' },
  { key: 'currentGroupKey', label: '当前分组键' },
] as const;
</script>

<template>
  <RulePage rule-type="number" title="自动编号规则" :fields="fields" />
</template>
