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
  {
    component: 'select',
    key: 'codeType',
    label: '编码类型',
    options: [
      { label: '二维码', value: 'QR' },
      { label: '条形码', value: 'BARCODE' },
    ],
  },
  { key: 'contentExpression', label: '内容表达式' },
  {
    component: 'select',
    key: 'position',
    label: '位置',
    options: positionOptions,
  },
  { component: 'number', key: 'width', label: '宽度' },
  { component: 'number', key: 'height', label: '高度' },
  { component: 'number', key: 'offsetX', label: '横向偏移' },
  { component: 'number', key: 'offsetY', label: '纵向偏移' },
] as const;
</script>

<template>
  <RulePage rule-type="code" title="编码规则" :fields="fields" />
</template>
