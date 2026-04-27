<script lang="ts" setup>
/** 成品检验记录页面（ProductCheckController → /production/quality/inspection-record） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductCheckApi } from '#/api/production/quality/product-check';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createInspectionRecord,
  getInspectionRecord,
  getInspectionRecordPage,
  updateInspectionRecord,
} from '#/api/production/quality/product-check';
import { useVbenForm } from '#/adapter/form';

defineOptions({ name: 'ProductionQualityProductCheck' });

const RESULT_OPTIONS = [
  { label: '合格', value: 1 },
  { label: '不合格', value: 0 },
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
    { fieldName: 'samplingId', label: '关联抽样ID', component: 'InputNumber',
      componentProps: { placeholder: '请输入抽样记录ID', min: 1, class: 'w-full' } },
    { fieldName: 'recordNumber', label: '记录编号', component: 'Input',
      componentProps: { placeholder: '请输入记录编号（可自动生成）' } },
    { fieldName: 'inspectionDate', label: '检验日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'inspector', label: '检验员', component: 'Input',
      componentProps: { placeholder: '请输入检验员' } },
    { fieldName: 'result', label: '检验结论', component: 'Select',
      componentProps: { options: RESULT_OPTIONS, placeholder: '请选择结论', class: 'w-full' } },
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
        await updateInspectionRecord({ id: editId.value, ...values } as ProductCheckApi.InspectionRecord);
        message.success('更新成功');
      } else {
        await createInspectionRecord(values as ProductCheckApi.InspectionRecord);
        message.success('创建成功');
      }
      await formModalApi.close();
      gridApi.query();
    } finally {
      formModalApi.unlock();
    }
  },
  async onOpenChange(isOpen) {
    if (!isOpen) {
      formApi.resetForm();
      editId.value = undefined;
      return;
    }
    const data = formModalApi.getData<{ id?: number }>();
    if (data?.id) {
      editId.value = data.id;
      formModalApi.lock();
      try {
        const record = await getInspectionRecord(data.id);
        await formApi.setValues(record);
      } finally {
        formModalApi.unlock();
      }
    }
  },
});

function handleCreate() {
  editId.value = undefined;
  formModalApi.setData({}).open();
}

function handleEdit(row: ProductCheckApi.InspectionRecord) {
  formModalApi.setData({ id: row.id }).open();
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { fieldName: 'planId', label: '计划ID', component: 'InputNumber',
        componentProps: { placeholder: '请输入计划ID', class: 'w-full' } },
      { fieldName: 'recordNumber', label: '记录编号', component: 'Input',
        componentProps: { placeholder: '请输入记录编号', allowClear: true } },
      { fieldName: 'inspector', label: '检验员', component: 'Input',
        componentProps: { placeholder: '请输入检验员', allowClear: true } },
      { fieldName: 'result', label: '检验结论', component: 'Select',
        componentProps: { options: RESULT_OPTIONS, placeholder: '请选择', allowClear: true } },
    ],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'recordNumber', title: '记录编号', width: 160, fixed: 'left' },
      { field: 'planId', title: '关联计划ID', width: 110 },
      { field: 'samplingId', title: '关联抽样ID', width: 110 },
      { field: 'inspector', title: '检验员', width: 100 },
      { field: 'inspectionDate', title: '检验日期', width: 120, formatter: 'formatDate' },
      {
        field: 'result', title: '检验结论', width: 90,
        formatter: ({ cellValue }) =>
          RESULT_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
      },
      { field: 'createTime', title: '创建时间', width: 160, formatter: 'formatDateTime' },
      { title: '操作', width: 100, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) =>
          getInspectionRecordPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          }),
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ProductCheckApi.InspectionRecord>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal :title="editId ? '编辑成品检验记录' : '新增成品检验记录'">
      <Form class="mx-3" />
    </FormModal>

    <Grid table-title="成品检验记录">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '新增检验记录',
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['production:quality:create'],
              onClick: handleCreate,
            },
          ]"
        />
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '编辑',
              icon: ACTION_ICON.EDIT,
              auth: ['production:quality:update'],
              onClick: () => handleEdit(row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

