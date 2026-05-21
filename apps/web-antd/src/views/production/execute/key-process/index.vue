<script lang="ts" setup>
/** 关键工序记录页面（KeyProcessRecordController → /production/execute/key-process） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { KeyProcessRecordApi } from '#/api/production/execute/key-process';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createKeyProcessRecord,
  deleteKeyProcessRecord,
  getKeyProcessRecord,
  getKeyProcessRecordPage,
  updateKeyProcessRecord,
} from '#/api/production/execute/key-process';
import { $t } from '#/locales';

defineOptions({ name: 'ProductionExecuteKeyProcess' });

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
    { fieldName: 'processName', label: '工序名称', component: 'Input',
      componentProps: { placeholder: '请输入工序名称' }, rules: 'required' },
    { fieldName: 'recordDate', label: '记录日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'operator', label: '操作员', component: 'Input',
      componentProps: { placeholder: '请输入操作员' }, rules: 'required' },
    { fieldName: 'checker', label: '复核人', component: 'Input',
      componentProps: { placeholder: '请输入复核人' } },
    { fieldName: 'inputQuantity', label: '投入数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入投入数量', min: 0, class: 'w-full' } },
    { fieldName: 'outputQuantity', label: '产出数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入产出数量', min: 0, class: 'w-full' } },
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
        await updateKeyProcessRecord({ id: editId.value, ...values } as KeyProcessRecordApi.KeyProcessRecord);
        message.success($t('ui.actionMessage.updateSuccess'));
      } else {
        await createKeyProcessRecord(values as KeyProcessRecordApi.KeyProcessRecord);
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
      try { await formApi.setValues(await getKeyProcessRecord(data.id)); }
      finally { formModalApi.unlock(); }
    }
  },
});

async function handleDelete(id: number) {
  const hide = message.loading({ content: $t('ui.actionMessage.deleting'), duration: 0 });
  try { await deleteKeyProcessRecord(id); message.success($t('ui.actionMessage.deleteSuccess')); gridApi.query(); }
  finally { hide(); }
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { fieldName: 'planId', label: '计划ID', component: 'InputNumber',
        componentProps: { placeholder: '按计划ID筛选', class: 'w-full' } },
      { fieldName: 'processName', label: '工序名称', component: 'Input',
        componentProps: { placeholder: '按工序名称筛选', allowClear: true } },
    ],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'processName', title: '工序名称', minWidth: 150, fixed: 'left' },
      { field: 'planId', title: '计划ID', width: 100 },
      { field: 'recordDate', title: '记录日期', width: 120, formatter: 'formatDate' },
      { field: 'operator', title: '操作员', width: 120 },
      { field: 'inputQuantity', title: '投入数量', width: 100 },
      { field: 'outputQuantity', title: '产出数量', width: 100 },
      { field: 'defectiveQuantity', title: '不良数量', width: 100 },
      { title: '操作', width: 160, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: { query: async ({ page }, formValues) =>
        getKeyProcessRecordPage({ pageNo: page.currentPage, pageSize: page.pageSize, ...formValues }) },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<KeyProcessRecordApi.KeyProcessRecord>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal :title="editId ? '编辑关键工序记录' : '新增关键工序记录'">
      <Form class="mx-3" />
    </FormModal>
    <Grid table-title="关键工序记录">
      <template #toolbar-tools>
        <TableAction :actions="[{ label: $t('ui.actionTitle.create', ['关键工序记录']), type: 'primary', icon: ACTION_ICON.ADD,
          auth: ['production:execute:key-process:create'], onClick: () => { editId = undefined; formModalApi.setData({}).open(); } }]" />
      </template>
      <template #actions="{ row }">
        <TableAction :actions="[
          { label: $t('common.edit'), type: 'link', icon: ACTION_ICON.EDIT,
            auth: ['production:execute:key-process:update'], onClick: () => formModalApi.setData({ id: row.id }).open() },
          { label: $t('common.delete'), type: 'link', danger: true,
            auth: ['production:execute:key-process:delete'],
            popConfirm: { title: $t('ui.actionMessage.deleteConfirm', [row.processName]), confirm: handleDelete.bind(null, row.id!) } },
        ]" />
      </template>
    </Grid>
  </Page>
</template>
