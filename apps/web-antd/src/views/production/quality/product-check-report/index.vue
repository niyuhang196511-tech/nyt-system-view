<script lang="ts" setup>
/** 成品检验报告页面（ProductCheckController → /production/quality/inspection-report） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductCheckApi } from '#/api/production/quality/product-check';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createInspectionReport,
  getInspectionReport,
  getInspectionReportPage,
} from '#/api/production/quality/product-check';
import { useVbenForm } from '#/adapter/form';

defineOptions({ name: 'ProductionQualityProductCheckReport' });

const CONCLUSION_OPTIONS = [
  { label: '合格', value: 1 },
  { label: '不合格', value: 0 },
];

const viewId = ref<number | undefined>();

const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 110 },
  wrapperClass: 'grid-cols-2',
  layout: 'vertical',
  showDefaultActions: false,
  schema: [
    { fieldName: 'planId', label: '关联计划ID', component: 'InputNumber',
      componentProps: { placeholder: '请输入计划ID', min: 1, class: 'w-full' } },
    { fieldName: 'recordId', label: '关联检验记录ID', component: 'InputNumber',
      componentProps: { placeholder: '请输入检验记录ID', min: 1, class: 'w-full' } },
    { fieldName: 'reportNumber', label: '报告编号', component: 'Input',
      componentProps: { placeholder: '请输入报告编号（可自动生成）' } },
    { fieldName: 'reportDate', label: '报告日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'approver', label: '批准人', component: 'Input',
      componentProps: { placeholder: '请输入批准人' } },
    { fieldName: 'conclusion', label: '质量结论', component: 'Select',
      componentProps: { options: CONCLUSION_OPTIONS, placeholder: '请选择结论', class: 'w-full' },
      rules: 'required' },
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
      await createInspectionReport(values as ProductCheckApi.InspectionReport);
      message.success('报告创建成功');
      await formModalApi.close();
      gridApi.query();
    } finally {
      formModalApi.unlock();
    }
  },
  async onOpenChange(isOpen) {
    if (!isOpen) {
      formApi.resetForm();
      viewId.value = undefined;
      return;
    }
    const data = formModalApi.getData<{ id?: number }>();
    if (data?.id) {
      viewId.value = data.id;
      formModalApi.lock();
      try {
        const record = await getInspectionReport(data.id);
        await formApi.setValues(record);
        formApi.setDisabled(true);
      } finally {
        formModalApi.unlock();
      }
    }
  },
});

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { fieldName: 'planId', label: '计划ID', component: 'InputNumber',
        componentProps: { placeholder: '请输入计划ID', class: 'w-full' } },
      { fieldName: 'reportNumber', label: '报告编号', component: 'Input',
        componentProps: { placeholder: '请输入报告编号', allowClear: true } },
      { fieldName: 'approver', label: '批准人', component: 'Input',
        componentProps: { placeholder: '请输入批准人', allowClear: true } },
      { fieldName: 'conclusion', label: '质量结论', component: 'Select',
        componentProps: { options: CONCLUSION_OPTIONS, placeholder: '请选择', allowClear: true } },
    ],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'reportNumber', title: '报告编号', width: 160, fixed: 'left' },
      { field: 'planId', title: '关联计划ID', width: 110 },
      { field: 'recordId', title: '关联检验记录ID', width: 130 },
      { field: 'approver', title: '批准人', width: 100 },
      { field: 'reportDate', title: '报告日期', width: 120, formatter: 'formatDate' },
      {
        field: 'conclusion', title: '质量结论', width: 90,
        formatter: ({ cellValue }) =>
          CONCLUSION_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
      },
      { field: 'createTime', title: '创建时间', width: 160, formatter: 'formatDateTime' },
      { title: '操作', width: 80, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) =>
          getInspectionReportPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          }),
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ProductCheckApi.InspectionReport>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal :title="viewId ? '检验报告详情' : '新增成品检验报告'">
      <Form class="mx-3" />
    </FormModal>

    <Grid table-title="成品检验报告">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '新增检验报告',
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['production:quality:create'],
              onClick: () => formModalApi.setData({}).open(),
            },
          ]"
        />
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '详情',
              icon: ACTION_ICON.VIEW,
              onClick: () => formModalApi.setData({ id: row.id }).open(),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

