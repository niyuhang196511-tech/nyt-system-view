<script lang="ts" setup>
/** 环氧乙烷灭菌记录列表页 */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SterilizationApi } from '#/api/production/quality/sterilization';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createEoSterilization,
  getEoSterilizationPage,
} from '#/api/production/quality/sterilization';
import { useVbenForm } from '#/adapter/form';

defineOptions({ name: 'ProductionQualityEoRecord' });

const EO_STATUS_OPTIONS = [
  { label: '待灭菌', value: 0 },
  { label: '进行中', value: 1 },
  { label: '已完成', value: 2 },
];

/* ---------- 新增弹窗 ---------- */
const [CreateForm, createFormApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 100 },
  wrapperClass: 'grid-cols-2',
  layout: 'vertical',
  showDefaultActions: false,
  schema: [
    { fieldName: 'batchNo', label: '灭菌批次号', component: 'Input',
      componentProps: { placeholder: '请输入批次号' }, rules: 'required' },
    { fieldName: 'planId', label: '关联计划ID', component: 'InputNumber',
      componentProps: { placeholder: '请输入计划ID', class: 'w-full', min: 1 } },
    { fieldName: 'quantity', label: '灭菌数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入数量', min: 0, class: 'w-full' }, rules: 'required' },
    { fieldName: 'sterilizationDate', label: '灭菌日期', component: 'DatePicker',
      componentProps: { placeholder: '选择日期', format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD', class: 'w-full' },
      rules: 'required' },
    { fieldName: 'operator', label: '操作员', component: 'Input',
      componentProps: { placeholder: '请输入操作员' } },
    { fieldName: 'remark', label: '备注', component: 'Textarea',
      componentProps: { placeholder: '请输入备注', autoSize: { minRows: 2 } },
      formItemClass: 'col-span-2' },
  ],
});

const [CreateModal, createModalApi] = useVbenModal({
  async onConfirm() {
    const { valid, values } = await createFormApi.validate();
    if (!valid) return;
    createModalApi.lock();
    try {
      await createEoSterilization(values as SterilizationApi.EoSterilization);
      message.success('创建成功');
      await createModalApi.close();
      gridApi.query();
    } finally {
      createModalApi.unlock();
    }
  },
  onOpenChange(isOpen) {
    if (!isOpen) createFormApi.resetForm();
  },
});

function handleCreate() {
  createModalApi.open();
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { fieldName: 'batchNo', label: '批次号', component: 'Input',
        componentProps: { placeholder: '请输入批次号', allowClear: true } },
      { fieldName: 'status', label: '状态', component: 'Select',
        componentProps: { options: EO_STATUS_OPTIONS, placeholder: '请选择状态', allowClear: true } },
    ],
  },
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'batchNo', title: '灭菌批次号', width: 180, fixed: 'left' },
      { field: 'planId', title: '关联计划ID', width: 120 },
      { field: 'quantity', title: '灭菌数量', width: 100 },
      { field: 'sterilizationDate', title: '灭菌日期', width: 120, formatter: 'formatDate' },
      { field: 'operator', title: '操作员', width: 120 },
      {
        field: 'status', title: '状态', width: 100,
        formatter: ({ cellValue }) =>
          EO_STATUS_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
      },
      { field: 'createTime', title: '创建时间', width: 160, formatter: 'formatDateTime' },
      { title: '操作', width: 80, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) =>
          getEoSterilizationPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          }),
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<SterilizationApi.EoSterilization>,
});
</script>

<template>
  <Page auto-content-height>
    <!-- 新增弹窗 -->
    <CreateModal title="新增EO灭菌记录">
      <CreateForm class="mx-3" />
    </CreateModal>

    <Grid table-title="环氧乙烷灭菌记录">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '新增灭菌记录',
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['production:quality:eo-sterilization:create'],
              onClick: handleCreate,
            },
          ]"
        />
      </template>
      <template #actions>
        <!-- 目前后端无单独 get/update/delete 接口，暂不提供操作 -->
        <span class="text-gray-400 text-xs">—</span>
      </template>
    </Grid>
  </Page>
</template>
