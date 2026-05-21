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
    key: 'watermarkType',
    label: '水印类型',
    options: [
      { label: '文字', value: 'TEXT' },
      { label: '图片', value: 'IMAGE' },
    ],
  },
  { key: 'text', label: '水印文字' },
  { component: 'imageUpload', key: 'imageUrl', label: '水印图片' },
  { component: 'number', key: 'opacity', label: '透明度' },
  { component: 'number', key: 'rotation', label: '旋转角度' },
  { component: 'number', key: 'width', label: '宽度' },
  { component: 'number', key: 'height', label: '高度' },
  {
    component: 'select',
    key: 'position',
    label: '位置',
    options: positionOptions,
  },
  { component: 'number', key: 'offsetX', label: '横向偏移' },
  { component: 'number', key: 'offsetY', label: '纵向偏移' },
] as const;
</script>

<template>
  <RulePage rule-type="watermark" title="水印规则" :fields="fields" />
</template>
