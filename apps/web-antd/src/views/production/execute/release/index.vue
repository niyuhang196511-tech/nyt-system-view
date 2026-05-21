<script lang="ts" setup>
/** 成品放行页面（ProductReleaseController → /production/execute/release） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductReleaseApi } from '#/api/production/execute/release';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createProductRelease,
  deleteProductRelease,
  getProductRelease,
  getProductReleasePage,
  updateProductRelease,
} from '#/api/production/execute/release';
import { $t } from '#/locales';

defineOptions({ name: 'ProductionExecuteRelease' });

const RESULT_OPTIONS = [{ label: '合格放行', value: 1 }, { label: '不合格', value: 0 }];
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
    { fieldName: 'batchNumber', label: '批次号', component: 'Input',
      componentProps: { placeholder: '请输入批次号' }, rules: 'required' },
    { fieldName: 'releaseDate', label: '放行日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'quantity', label: '放行数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入放行数量', min: 0, class: 'w-full' }, rules: 'required' },
    { fieldName: 'releaser', label: '放行人', component: 'Input',
      componentProps: { placeholder: '请输入放行人' }, rules: 'required' },
    { fieldName: 'result', label: '放行结果', component: 'Select',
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
        await updateProductRelease({ id: editId.value, ...values } as ProductReleaseApi.ProductRelease);
        message.success($t('ui.actionMessage.updateSuccess'));
      } else {
        await createProductRelease(values as ProductReleaseApi.ProductRelease);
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
      try { await formApi.setValues(await getProductRelease(data.id)); }
      finally { formModalApi.unlock(); }
    }
  },
});

async function handleDelete(id: number) {
  const hide = message.loading({ content: $t('ui.actionMessage.deleting'), duration: 0 });
  try { await deleteProductRelease(id); message.success($t('ui.actionMessage.deleteSuccess')); gridApi.query(); }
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
      { field: 'batchNumber', title: '批次号', width: 160, fixed: 'left' },
      { field: 'releaseNumber', title: '放行单号', width: 160 },
      { field: 'planId', title: '计划ID', width: 100 },
      { field: 'releaseDate', title: '放行日期', width: 120, formatter: 'formatDate' },
      { field: 'quantity', title: '放行数量', width: 100 },
      { field: 'releaser', title: '放行人', width: 120 },
      { field: 'result', title: '放行结果', width: 100,
        formatter: ({ cellValue }) => RESULT_OPTIONS.find(o => o.value === cellValue)?.label ?? '-' },
      { title: '操作', width: 160, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: { query: async ({ page }, formValues) =>
        getProductReleasePage({ pageNo: page.currentPage, pageSize: page.pageSize, ...formValues }) },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ProductReleaseApi.ProductRelease>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal :title="editId ? '编辑放行单' : '新增放行单'">
      <Form class="mx-3" />
    </FormModal>
    <Grid table-title="成品放行单">
      <template #toolbar-tools>
        <TableAction :actions="[{ label: $t('ui.actionTitle.create', ['放行单']), type: 'primary', icon: ACTION_ICON.ADD,
          auth: ['production:execute:release:create'], onClick: () => { editId = undefined; formModalApi.setData({}).open(); } }]" />
      </template>
      <template #actions="{ row }">
        <TableAction :actions="[
          { label: $t('common.edit'), type: 'link', icon: ACTION_ICON.EDIT,
            auth: ['production:execute:release:update'], onClick: () => formModalApi.setData({ id: row.id }).open() },
          { label: $t('common.delete'), type: 'link', danger: true,
            auth: ['production:execute:release:delete'],
            popConfirm: { title: $t('ui.actionMessage.deleteConfirm', [row.batchNumber]), confirm: handleDelete.bind(null, row.id!) } },
        ]" />
      </template>
    </Grid>
  </Page>
</template>
