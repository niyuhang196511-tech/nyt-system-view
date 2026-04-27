<script lang="ts" setup>
/** 灭菌交接记录页面（SterilizationController → /production/quality/sterilization-handover） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SterilizationApi } from '#/api/production/quality/sterilization';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createSterilizationHandover,
  getSterilizationHandoverPage,
} from '#/api/production/quality/sterilization';
import { useVbenForm } from '#/adapter/form';

defineOptions({ name: 'ProductionQualitySterilizationHandover' });

const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 110 },
  wrapperClass: 'grid-cols-2',
  layout: 'vertical',
  showDefaultActions: false,
  schema: [
    { fieldName: 'applicationId', label: '申请单ID', component: 'InputNumber',
      componentProps: { placeholder: '请输入灭菌申请单ID', min: 1, class: 'w-full' } },
    { fieldName: 'handoverNumber', label: '交接编号', component: 'Input',
      componentProps: { placeholder: '请输入交接编号（可自动生成）' } },
    { fieldName: 'handoverDate', label: '交接日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'quantity', label: '交接数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入数量', min: 0, class: 'w-full' } },
    { fieldName: 'handoverPerson', label: '交接人', component: 'Input',
      componentProps: { placeholder: '请输入交接人' }, rules: 'required' },
    { fieldName: 'receiver', label: '接收人', component: 'Input',
      componentProps: { placeholder: '请输入接收人' }, rules: 'required' },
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
      await createSterilizationHandover(values as SterilizationApi.SterilizationHandover);
      message.success('交接记录创建成功');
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
      { fieldName: 'applicationId', label: '申请单ID', component: 'InputNumber',
        componentProps: { placeholder: '请输入申请单ID', class: 'w-full' } },
      { fieldName: 'handoverPerson', label: '交接人', component: 'Input',
        componentProps: { placeholder: '请输入交接人', allowClear: true } },
      { fieldName: 'receiver', label: '接收人', component: 'Input',
        componentProps: { placeholder: '请输入接收人', allowClear: true } },
    ],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'handoverNumber', title: '交接编号', width: 160, fixed: 'left' },
      { field: 'applicationId', title: '申请单ID', width: 100 },
      { field: 'quantity', title: '交接数量', width: 100 },
      { field: 'handoverPerson', title: '交接人', width: 100 },
      { field: 'receiver', title: '接收人', width: 100 },
      { field: 'handoverDate', title: '交接日期', width: 120, formatter: 'formatDate' },
      { field: 'remark', title: '备注', minWidth: 150 },
      { field: 'createTime', title: '创建时间', width: 160, formatter: 'formatDateTime' },
      { title: '操作', width: 80, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) =>
          getSterilizationHandoverPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          }),
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<SterilizationApi.SterilizationHandover>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal title="新增灭菌交接记录">
      <Form class="mx-3" />
    </FormModal>

    <Grid table-title="灭菌交接记录">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '新增交接记录',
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

