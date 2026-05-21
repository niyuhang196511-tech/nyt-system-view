<script lang="ts" setup>
/** 批次生产记录页面（BatchProductionRecordController → /production/execute/batch-record） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { BatchProductionRecordApi } from '#/api/production/execute/batch-record';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createBatchProductionRecord,
  deleteBatchProductionRecord,
  getBatchProductionRecord,
  getBatchProductionRecordPage,
  updateBatchProductionRecord,
} from '#/api/production/execute/batch-record';
import { $t } from '#/locales';

defineOptions({ name: 'ProductionExecuteBatchRecord' });

const editId = ref<number | undefined>();

const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 100 },
  wrapperClass: 'grid-cols-2',
  layout: 'vertical',
  showDefaultActions: false,
  schema: [
    { fieldName: 'id', component: 'Input',
      dependencies: { triggerFields: [''], show: () => false } },
    { fieldName: 'planId', label: '生产计划ID', component: 'InputNumber',
      componentProps: { placeholder: '请输入计划ID', min: 1, class: 'w-full' }, rules: 'required' },
    { fieldName: 'batchNumber', label: '批次号', component: 'Input',
      componentProps: { placeholder: '请输入批次号' }, rules: 'required' },
    { fieldName: 'productionDate', label: '生产日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'quantity', label: '生产数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入数量', min: 0, class: 'w-full' }, rules: 'required' },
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
        await updateBatchProductionRecord({ id: editId.value, ...values } as BatchProductionRecordApi.BatchProductionRecord);
        message.success($t('ui.actionMessage.updateSuccess'));
      } else {
        await createBatchProductionRecord(values as BatchProductionRecordApi.BatchProductionRecord);
        message.success($t('ui.actionMessage.createSuccess'));
      }
      await formModalApi.close();
      gridApi.query();
    } finally {
      formModalApi.unlock();
    }
  },
  async onOpenChange(isOpen) {
    if (!isOpen) { formApi.resetForm(); editId.value = undefined; return; }
    const data = formModalApi.getData<{ id?: number }>();
    if (data?.id) {
      editId.value = data.id;
      formModalApi.lock();
      try {
        const record = await getBatchProductionRecord(data.id);
        await formApi.setValues(record);
      } finally { formModalApi.unlock(); }
    }
  },
});

async function handleDelete(id: number) {
  const hide = message.loading({ content: $t('ui.actionMessage.deleting'), duration: 0 });
  try {
    await deleteBatchProductionRecord(id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    gridApi.query();
  } finally { hide(); }
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { fieldName: 'planId', label: '计划ID', component: 'InputNumber',
        componentProps: { placeholder: '按计划ID筛选', class: 'w-full' } },
    ],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'batchNumber', title: '批次号', width: 160, fixed: 'left' },
      { field: 'planId', title: '计划ID', width: 100 },
      { field: 'quantity', title: '生产数量', width: 100 },
      { field: 'productionDate', title: '生产日期', width: 120, formatter: 'formatDate' },
      { field: 'remark', title: '备注', minWidth: 160 },
      { title: '操作', width: 160, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) =>
          getBatchProductionRecordPage({ pageNo: page.currentPage, pageSize: page.pageSize, ...formValues }),
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<BatchProductionRecordApi.BatchProductionRecord>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal :title="editId ? '编辑批次记录' : '新增批次记录'">
      <Form class="mx-3" />
    </FormModal>
    <Grid table-title="批次生产记录">
      <template #toolbar-tools>
        <TableAction :actions="[{ label: $t('ui.actionTitle.create', ['批次记录']), type: 'primary', icon: ACTION_ICON.ADD,
          auth: ['production:execute:batch-record:create'], onClick: () => { editId = undefined; formModalApi.setData({}).open(); } }]" />
      </template>
      <template #actions="{ row }">
        <TableAction :actions="[
          { label: $t('common.edit'), type: 'link', icon: ACTION_ICON.EDIT,
            auth: ['production:execute:batch-record:update'], onClick: () => formModalApi.setData({ id: row.id }).open() },
          { label: $t('common.delete'), type: 'link', danger: true,
            auth: ['production:execute:batch-record:delete'],
            popConfirm: { title: $t('ui.actionMessage.deleteConfirm', [row.batchNumber]), confirm: handleDelete.bind(null, row.id!) } },
        ]" />
      </template>
    </Grid>
  </Page>
</template>
