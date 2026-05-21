<script setup lang="ts">
import RulePage from './RulePage.vue';

const positionOptions = [
  { label: '左上', value: 'TOP_LEFT' },
  { label: '右上', value: 'TOP_RIGHT' },
  { label: '左下', value: 'BOTTOM_LEFT' },
  { label: '右下', value: 'BOTTOM_RIGHT' },
  { label: '居中', value: 'CENTER' },
];

const fields = [
  { component: 'imageUpload', key: 'imageUrl', label: '印章图片' },
  {
    component: 'select',
    key: 'position',
    label: '位置',
    options: positionOptions,
  },
  { component: 'number', key: 'width', label: '宽度' },
  { component: 'number', key: 'height', label: '高度' },
  { component: 'number', key: 'opacity', label: '透明度' },
  { component: 'number', key: 'offsetX', label: '横向偏移' },
  { component: 'number', key: 'offsetY', label: '纵向偏移' },
] as const;
</script>

<template>
  <RulePage rule-type="seal" title="印章配置" :fields="fields" />
</template>
