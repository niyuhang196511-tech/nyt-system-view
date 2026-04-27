<script lang="ts" setup>
/** 生物负载检测记录页面（SterilizationController → /production/quality/bioburden） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SterilizationApi } from '#/api/production/quality/sterilization';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createBioburdenDetectionRecord,
  getBioburdenDetectionRecordPage,
} from '#/api/production/quality/sterilization';
import { useVbenForm } from '#/adapter/form';

defineOptions({ name: 'ProductionQualityBioburden' });

const RESULT_OPTIONS = [
  { label: '合格', value: 1 },
  { label: '不合格', value: 0 },
];

const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 100 },
  wrapperClass: 'grid-cols-2',
  layout: 'vertical',
  showDefaultActions: false,
  schema: [
    { fieldName: 'batchNumber', label: '批次号', component: 'Input',
      componentProps: { placeholder: '请输入批次号' }, rules: 'required' },
    { fieldName: 'planId', label: '关联计划ID', component: 'InputNumber',
      componentProps: { placeholder: '请输入计划ID', min: 1, class: 'w-full' } },
    { fieldName: 'recordNumber', label: '记录编号', component: 'Input',
      componentProps: { placeholder: '请输入记录编号（可自动生成）' } },
    { fieldName: 'detectionDate', label: '检测日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'sampleQuantity', label: '样品数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入样品数量', min: 0, class: 'w-full' } },
    { fieldName: 'bioburdenCount', label: '菌落数(CFU)', component: 'InputNumber',
      componentProps: { placeholder: '请输入菌落数', min: 0, class: 'w-full' } },
    { fieldName: 'standardLimit', label: '标准限值', component: 'InputNumber',
      componentProps: { placeholder: '请输入标准限值', min: 0, class: 'w-full' } },
    { fieldName: 'inspector', label: '检测员', component: 'Input',
      componentProps: { placeholder: '请输入检测员' } },
    { fieldName: 'result', label: '检测结果', component: 'Select',
      componentProps: { options: RESULT_OPTIONS, placeholder: '请选择结果', class: 'w-full' } },
    { fieldName: 'remark', label: '备注', component: 'Textarea',
      componentProps: { placeholder: '请输入备注', autoSize: { minRows: 2 } },
      formItemClass: 'col-span-2' },
  ],
});

const [FormModal, formModalApi] = useVbenModal({
  async onConfirm() {
    const { valid, values } = await formApi.validate();
    if (!valid) return;
    formModalApi.lock();
    try {
      await createBioburdenDetectionRecord(values as SterilizationApi.BioburdenDetectionRecord);
      message.success('检测记录创建成功');
      await formModalApi.close();
      gridApi.query();
    } finally {
      formModalApi.unlock();
    }
  },
  onOpenChange(isOpen) {
    if (!isOpen) formApi.resetForm();
  },
});

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { fieldName: 'batchNumber', label: '批次号', component: 'Input',
        componentProps: { placeholder: '请输入批次号', allowClear: true } },
      { fieldName: 'planId', label: '计划ID', component: 'InputNumber',
        componentProps: { placeholder: '请输入计划ID', class: 'w-full' } },
      { fieldName: 'result', label: '检测结果', component: 'Select',
        componentProps: { options: RESULT_OPTIONS, placeholder: '请选择结果', allowClear: true } },
    ],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'recordNumber', title: '记录编号', width: 160, fixed: 'left' },
      { field: 'batchNumber', title: '批次号', width: 130 },
      { field: 'planId', title: '关联计划ID', width: 110 },
      { field: 'sampleQuantity', title: '样品数量', width: 100 },
      { field: 'bioburdenCount', title: '菌落数(CFU)', width: 120 },
      { field: 'standardLimit', title: '标准限值', width: 100 },
      { field: 'inspector', title: '检测员', width: 100 },
      { field: 'detectionDate', title: '检测日期', width: 120, formatter: 'formatDate' },
      {
        field: 'result', title: '检测结果', width: 90,
        formatter: ({ cellValue }) =>
          RESULT_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
      },
      { field: 'createTime', title: '创建时间', width: 160, formatter: 'formatDateTime' },
      { title: '操作', width: 80, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) =>
          getBioburdenDetectionRecordPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          }),
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<SterilizationApi.BioburdenDetectionRecord>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal title="新增生物负载检测记录">
      <Form class="mx-3" />
    </FormModal>

    <Grid table-title="初始污染菌检测原始记录">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '新增检测记录',
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['production:quality:create'],
              onClick: () => formModalApi.setData({}).open(),
            },
          ]"
        />
      </template>
      <template #actions>
        <span class="text-gray-400 text-xs">—</span>
      </template>
    </Grid>
  </Page>
</template>

