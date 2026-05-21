<script lang="ts" setup>
/** 清场记录页面（ClearanceRecordController → /production/execute/clearance） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ClearanceRecordApi } from '#/api/production/execute/clearance';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createClearanceRecord,
  deleteClearanceRecord,
  getClearanceRecord,
  getClearanceRecordPage,
  updateClearanceRecord,
} from '#/api/production/execute/clearance';
import { $t } from '#/locales';

defineOptions({ name: 'ProductionExecuteClearance' });

const RESULT_OPTIONS = [{ label: '合格', value: 1 }, { label: '不合格', value: 0 }];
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
    { fieldName: 'clearanceDate', label: '清场日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'area', label: '清场区域', component: 'Input',
      componentProps: { placeholder: '请输入清场区域' }, rules: 'required' },
    { fieldName: 'cleaner', label: '清场人', component: 'Input',
      componentProps: { placeholder: '请输入清场人' }, rules: 'required' },
    { fieldName: 'checker', label: '复核人', component: 'Input',
      componentProps: { placeholder: '请输入复核人' } },
    { fieldName: 'result', label: '清场结果', component: 'Select',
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
      if (editId.value) {
        await updateClearanceRecord({ id: editId.value, ...values } as ClearanceRecordApi.ClearanceRecord);
        message.success($t('ui.actionMessage.updateSuccess'));
      } else {
        await createClearanceRecord(values as ClearanceRecordApi.ClearanceRecord);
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
      try { await formApi.setValues(await getClearanceRecord(data.id)); }
      finally { formModalApi.unlock(); }
    }
  },
});

async function handleDelete(id: number) {
  const hide = message.loading({ content: $t('ui.actionMessage.deleting'), duration: 0 });
  try { await deleteClearanceRecord(id); message.success($t('ui.actionMessage.deleteSuccess')); gridApi.query(); }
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
      { field: 'area', title: '清场区域', minWidth: 140, fixed: 'left' },
      { field: 'planId', title: '计划ID', width: 100 },
      { field: 'clearanceDate', title: '清场日期', width: 120, formatter: 'formatDate' },
      { field: 'cleaner', title: '清场人', width: 120 },
      { field: 'checker', title: '复核人', width: 120 },
      { field: 'result', title: '结果', width: 90,
        formatter: ({ cellValue }) => RESULT_OPTIONS.find(o => o.value === cellValue)?.label ?? '-' },
      { title: '操作', width: 160, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: { query: async ({ page }, formValues) =>
        getClearanceRecordPage({ pageNo: page.currentPage, pageSize: page.pageSize, ...formValues }) },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ClearanceRecordApi.ClearanceRecord>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal :title="editId ? '编辑清场记录' : '新增清场记录'">
      <Form class="mx-3" />
    </FormModal>
    <Grid table-title="清场记录">
      <template #toolbar-tools>
        <TableAction :actions="[{ label: $t('ui.actionTitle.create', ['清场记录']), type: 'primary', icon: ACTION_ICON.ADD,
          auth: ['production:execute:clearance:create'], onClick: () => { editId = undefined; formModalApi.setData({}).open(); } }]" />
      </template>
      <template #actions="{ row }">
        <TableAction :actions="[
          { label: $t('common.edit'), type: 'link', icon: ACTION_ICON.EDIT,
            auth: ['production:execute:clearance:update'], onClick: () => formModalApi.setData({ id: row.id }).open() },
          { label: $t('common.delete'), type: 'link', danger: true,
            auth: ['production:execute:clearance:delete'],
            popConfirm: { title: $t('ui.actionMessage.deleteConfirm', [row.area]), confirm: handleDelete.bind(null, row.id!) } },
        ]" />
      </template>
    </Grid>
  </Page>
</template>
