<script lang="ts" setup>
/** 灭菌申请单页面（SterilizationController → /production/quality/sterilization-application） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SterilizationApi } from '#/api/production/quality/sterilization';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createSterilizationApplication,
  getSterilizationApplicationPage,
} from '#/api/production/quality/sterilization';
import { useVbenForm } from '#/adapter/form';

defineOptions({ name: 'ProductionQualitySterilizationApplication' });

const STATUS_OPTIONS = [
  { label: '待审批', value: 0 },
  { label: '已批准', value: 1 },
];

const editId = ref<number | undefined>();

const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 110 },
  wrapperClass: 'grid-cols-2',
  layout: 'vertical',
  showDefaultActions: false,
  schema: [
    { fieldName: 'planId', label: '关联计划ID', component: 'InputNumber',
      componentProps: { placeholder: '请输入计划ID', min: 1, class: 'w-full' } },
    { fieldName: 'applicationNumber', label: '申请编号', component: 'Input',
      componentProps: { placeholder: '请输入申请编号（可自动生成）' } },
    { fieldName: 'applicationDate', label: '申请日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'batchNumber', label: '批次号', component: 'Input',
      componentProps: { placeholder: '请输入批次号' }, rules: 'required' },
    { fieldName: 'quantity', label: '申请数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入数量', min: 0, class: 'w-full' }, rules: 'required' },
    { fieldName: 'sterilizationMethod', label: '灭菌方式', component: 'Input',
      componentProps: { placeholder: '如：环氧乙烷（EO）' } },
    { fieldName: 'applicant', label: '申请人', component: 'Input',
      componentProps: { placeholder: '请输入申请人' }, rules: 'required' },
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
      await createSterilizationApplication(values as SterilizationApi.SterilizationApplication);
      message.success('申请单创建成功');
      await formModalApi.close();
      gridApi.query();
    } finally {
      formModalApi.unlock();
    }
  },
  onOpenChange(isOpen) {
    if (!isOpen) {
      formApi.resetForm();
      editId.value = undefined;
    }
  },
});

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { fieldName: 'planId', label: '计划ID', component: 'InputNumber',
        componentProps: { placeholder: '请输入计划ID', class: 'w-full' } },
      { fieldName: 'batchNumber', label: '批次号', component: 'Input',
        componentProps: { placeholder: '请输入批次号', allowClear: true } },
      { fieldName: 'applicant', label: '申请人', component: 'Input',
        componentProps: { placeholder: '请输入申请人', allowClear: true } },
      { fieldName: 'status', label: '状态', component: 'Select',
        componentProps: { options: STATUS_OPTIONS, placeholder: '请选择状态', allowClear: true } },
    ],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'applicationNumber', title: '申请编号', width: 160, fixed: 'left' },
      { field: 'batchNumber', title: '批次号', width: 140 },
      { field: 'planId', title: '关联计划ID', width: 110 },
      { field: 'quantity', title: '申请数量', width: 100 },
      { field: 'sterilizationMethod', title: '灭菌方式', width: 130 },
      { field: 'applicant', title: '申请人', width: 100 },
      { field: 'applicationDate', title: '申请日期', width: 120, formatter: 'formatDate' },
      {
        field: 'status', title: '状态', width: 90,
        formatter: ({ cellValue }) =>
          STATUS_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
      },
      { field: 'createTime', title: '创建时间', width: 160, formatter: 'formatDateTime' },
      { title: '操作', width: 80, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) =>
          getSterilizationApplicationPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          }),
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<SterilizationApi.SterilizationApplication>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal title="新增灭菌申请单">
      <Form class="mx-3" />
    </FormModal>

    <Grid table-title="灭菌申请单">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '新增申请单',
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

