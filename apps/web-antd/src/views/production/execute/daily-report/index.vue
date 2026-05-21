<script lang="ts" setup>
/** 生产日报页面（DailyProductionReportController → /production/execute/daily-report） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { DailyProductionReportApi } from '#/api/production/execute/daily-report';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createDailyProductionReport,
  deleteDailyProductionReport,
  getDailyProductionReport,
  getDailyProductionReportPage,
  updateDailyProductionReport,
} from '#/api/production/execute/daily-report';
import { $t } from '#/locales';

defineOptions({ name: 'ProductionExecuteDailyReport' });

const editId = ref<number | undefined>();

const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 100 },
  wrapperClass: 'grid-cols-2',
  layout: 'vertical',
  showDefaultActions: false,
  schema: [
    { fieldName: 'id', component: 'Input', dependencies: { triggerFields: [''], show: () => false } },
    { fieldName: 'planId', label: '生产计划ID', component: 'InputNumber',
      componentProps: { placeholder: '请输入计划ID', min: 1, class: 'w-full' }, rules: 'required' },
    { fieldName: 'reportDate', label: '报告日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'reporter', label: '报告人', component: 'Input',
      componentProps: { placeholder: '请输入报告人' }, rules: 'required' },
    { fieldName: 'producedQuantity', label: '生产数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入生产数量', min: 0, class: 'w-full' }, rules: 'required' },
    { fieldName: 'defectiveQuantity', label: '不良数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入不良数量', min: 0, class: 'w-full' } },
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
      if (editId.value) {
        await updateDailyProductionReport({ id: editId.value, ...values } as DailyProductionReportApi.DailyProductionReport);
        message.success($t('ui.actionMessage.updateSuccess'));
      } else {
        await createDailyProductionReport(values as DailyProductionReportApi.DailyProductionReport);
        message.success($t('ui.actionMessage.createSuccess'));
      }
      await formModalApi.close();
      gridApi.query();
    } finally { formModalApi.unlock(); }
  },
  async onOpenChange(isOpen) {
    if (!isOpen) { formApi.resetForm(); editId.value = undefined; return; }
    const data = formModalApi.getData<{ id?: number }>();
    if (data?.id) {
      editId.value = data.id;
      formModalApi.lock();
      try { await formApi.setValues(await getDailyProductionReport(data.id)); }
      finally { formModalApi.unlock(); }
    }
  },
});

async function handleDelete(id: number) {
  const hide = message.loading({ content: $t('ui.actionMessage.deleting'), duration: 0 });
  try { await deleteDailyProductionReport(id); message.success($t('ui.actionMessage.deleteSuccess')); gridApi.query(); }
  finally { hide(); }
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [{ fieldName: 'planId', label: '计划ID', component: 'InputNumber',
      componentProps: { placeholder: '按计划ID筛选', class: 'w-full' } }],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'reportDate', title: '报告日期', width: 130, fixed: 'left', formatter: 'formatDate' },
      { field: 'planId', title: '计划ID', width: 100 },
      { field: 'reporter', title: '报告人', width: 120 },
      { field: 'producedQuantity', title: '生产数量', width: 100 },
      { field: 'defectiveQuantity', title: '不良数量', width: 100 },
      { field: 'remark', title: '备注', minWidth: 160 },
      { title: '操作', width: 160, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: { query: async ({ page }, formValues) =>
        getDailyProductionReportPage({ pageNo: page.currentPage, pageSize: page.pageSize, ...formValues }) },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<DailyProductionReportApi.DailyProductionReport>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal :title="editId ? '编辑生产日报' : '新增生产日报'">
      <Form class="mx-3" />
    </FormModal>
    <Grid table-title="生产日报">
      <template #toolbar-tools>
        <TableAction :actions="[{ label: $t('ui.actionTitle.create', ['日报']), type: 'primary', icon: ACTION_ICON.ADD,
          auth: ['production:execute:daily-report:create'], onClick: () => { editId = undefined; formModalApi.setData({}).open(); } }]" />
      </template>
      <template #actions="{ row }">
        <TableAction :actions="[
          { label: $t('common.edit'), type: 'link', icon: ACTION_ICON.EDIT,
            auth: ['production:execute:daily-report:update'], onClick: () => formModalApi.setData({ id: row.id }).open() },
          { label: $t('common.delete'), type: 'link', danger: true,
            auth: ['production:execute:daily-report:delete'],
            popConfirm: { title: $t('ui.actionMessage.deleteConfirm', [row.reportDate]), confirm: handleDelete.bind(null, row.id!) } },
        ]" />
      </template>
    </Grid>
  </Page>
</template>
