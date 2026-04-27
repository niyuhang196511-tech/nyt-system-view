<script lang="ts" setup>
/** 生产领料管理页面（ProductionRequisitionController → /production/plan/requisition） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { RequisitionApi } from '#/api/production/execute/requisition';

import { computed } from 'vue';

import { useRoute } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  fulfillRequisition,
  getPlanRequisitions,
} from '#/api/production/execute/requisition';

defineOptions({ name: 'ProductionExecuteRequisition' });

const route = useRoute();

/** 从路由 query 中获取 planId */
const planId = computed(() => {
  const id = route.query.planId;
  return id ? Number(id) : undefined;
});

const REQ_STATUS_OPTIONS = [
  { label: '待领料', value: 0 },
  { label: '已领料', value: 1 },
];

/* ---------- 领料履行弹窗 ---------- */
const [FulfillForm, fulfillFormApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 100 },
  wrapperClass: 'grid-cols-1',
  layout: 'vertical',
  showDefaultActions: false,
  schema: [
    { fieldName: 'id', component: 'Input',
      dependencies: { triggerFields: [''], show: () => false } },
    { fieldName: 'actualQuantity', label: '实际数量', component: 'InputNumber',
      componentProps: { placeholder: '请输入实际领料数量', min: 0, class: 'w-full' } },
    { fieldName: 'remark', label: '备注', component: 'Textarea',
      componentProps: { placeholder: '请输入备注', autoSize: { minRows: 2 } } },
  ],
});

const [FulfillModal, fulfillModalApi] = useVbenModal({
  async onConfirm() {
    const { valid, values } = await fulfillFormApi.validate();
    if (!valid) return;
    fulfillModalApi.lock();
    try {
      await fulfillRequisition(values as RequisitionApi.FulfillParam);
      message.success('领料已确认');
      await fulfillModalApi.close();
      gridApi.query();
    } finally {
      fulfillModalApi.unlock();
    }
  },
  onOpenChange(isOpen) {
    if (!isOpen) fulfillFormApi.resetForm();
  },
});

function handleFulfill(row: RequisitionApi.Requisition) {
  fulfillFormApi.setValues({ id: row.id });
  fulfillModalApi.open();
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'materialCode', title: '物料编码', width: 140, fixed: 'left' },
      { field: 'materialName', title: '物料名称', minWidth: 160 },
      { field: 'quantity', title: '需求数量', width: 100 },
      { field: 'unit', title: '单位', width: 80 },
      { field: 'requester', title: '领料人', width: 120 },
      { field: 'requireDate', title: '需求日期', width: 120, formatter: 'formatDate' },
      { field: 'fulfillTime', title: '履行时间', width: 160, formatter: 'formatDateTime' },
      {
        field: 'status', title: '状态', width: 100,
        formatter: ({ cellValue }) =>
          REQ_STATUS_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
      },
      { title: '操作', width: 100, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async () => {
          if (!planId.value) return { list: [], total: 0 };
          const list = await getPlanRequisitions(planId.value);
          return { list, total: list.length };
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true },
  } as VxeTableGridOptions<RequisitionApi.Requisition>,
});
</script>

<template>
  <Page auto-content-height>
    <FulfillModal title="确认领料">
      <FulfillForm class="mx-3" />
    </FulfillModal>

    <div v-if="!planId" class="p-4 text-gray-500">
      请从生产计划页面选择计划后查看对应领料单。
    </div>

    <Grid v-else :table-title="`领料单 — 计划 #${planId}`">
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '确认领料',
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['production:plan:requisition:fulfill'],
              ifShow: () => row.status === 0,
              onClick: handleFulfill.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
