<script lang="ts" setup>
/** 特殊工序洗涤记录页面（SpecialProcessController → /production/execute/special-process/washing） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SpecialProcessApi } from '#/api/production/execute/special-process';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createWashing,
  deleteWashing,
  getWashing,
  getWashingPage,
  updateWashing,
} from '#/api/production/execute/special-process';
import { $t } from '#/locales';

defineOptions({ name: 'ProductionExecuteSpecialProcess' });

const WASHING_TYPE_OPTIONS = [{ label: '粗洗', value: 1 }, { label: '精洗', value: 2 }];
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
    { fieldName: 'washingType', label: '洗涤类型', component: 'Select',
      componentProps: { options: WASHING_TYPE_OPTIONS, placeholder: '请选择洗涤类型', class: 'w-full' }, rules: 'required' },
    { fieldName: 'washingDate', label: '洗涤日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'operator', label: '操作员', component: 'Input',
      componentProps: { placeholder: '请输入操作员' }, rules: 'required' },
    { fieldName: 'waterTemperature', label: '水温(℃)', component: 'InputNumber',
      componentProps: { placeholder: '请输入水温', class: 'w-full', precision: 1 } },
    { fieldName: 'washingDuration', label: '洗涤时长(分钟)', component: 'InputNumber',
      componentProps: { placeholder: '请输入洗涤时长', min: 0, class: 'w-full' } },
    { fieldName: 'result', label: '洗涤结果', component: 'Select',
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
        await updateWashing({ id: editId.value, ...values } as SpecialProcessApi.WashingRecord);
        message.success($t('ui.actionMessage.updateSuccess'));
      } else {
        await createWashing(values as SpecialProcessApi.WashingRecord);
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
      try { await formApi.setValues(await getWashing(data.id)); }
      finally { formModalApi.unlock(); }
    }
  },
});

async function handleDelete(id: number) {
  const hide = message.loading({ content: $t('ui.actionMessage.deleting'), duration: 0 });
  try { await deleteWashing(id); message.success($t('ui.actionMessage.deleteSuccess')); gridApi.query(); }
  finally { hide(); }
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { fieldName: 'planId', label: '计划ID', component: 'InputNumber',
        componentProps: { placeholder: '按计划ID筛选', class: 'w-full' } },
      { fieldName: 'washingType', label: '洗涤类型', component: 'Select',
        componentProps: { options: WASHING_TYPE_OPTIONS, placeholder: '请选择洗涤类型', allowClear: true } },
    ],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'washingType', title: '洗涤类型', width: 100, fixed: 'left',
        formatter: ({ cellValue }) => WASHING_TYPE_OPTIONS.find(o => o.value === cellValue)?.label ?? '-' },
      { field: 'planId', title: '计划ID', width: 100 },
      { field: 'washingDate', title: '洗涤日期', width: 120, formatter: 'formatDate' },
      { field: 'operator', title: '操作员', width: 120 },
      { field: 'waterTemperature', title: '水温(℃)', width: 100 },
      { field: 'washingDuration', title: '时长(分钟)', width: 110 },
      { field: 'result', title: '结果', width: 90,
        formatter: ({ cellValue }) => RESULT_OPTIONS.find(o => o.value === cellValue)?.label ?? '-' },
      { title: '操作', width: 160, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: { query: async ({ page }, formValues) =>
        getWashingPage({ pageNo: page.currentPage, pageSize: page.pageSize, ...formValues }) },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<SpecialProcessApi.WashingRecord>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal :title="editId ? '编辑洗涤记录' : '新增洗涤记录'">
      <Form class="mx-3" />
    </FormModal>
    <Grid table-title="特殊工序 - 洗涤记录">
      <template #toolbar-tools>
        <TableAction :actions="[{ label: $t('ui.actionTitle.create', ['洗涤记录']), type: 'primary', icon: ACTION_ICON.ADD,
          auth: ['production:execute:special-process:create'], onClick: () => { editId = undefined; formModalApi.setData({}).open(); } }]" />
      </template>
      <template #actions="{ row }">
        <TableAction :actions="[
          { label: $t('common.edit'), type: 'link', icon: ACTION_ICON.EDIT,
            auth: ['production:execute:special-process:update'], onClick: () => { editId = row.id; formModalApi.setData({ id: row.id }).open(); } },
          { label: $t('common.delete'), type: 'link', danger: true,
            auth: ['production:execute:special-process:delete'],
            popConfirm: { title: $t('ui.actionMessage.deleteConfirm', ['该洗涤记录']), confirm: handleDelete.bind(null, row.id!) } },
        ]" />
      </template>
    </Grid>
  </Page>
</template>
