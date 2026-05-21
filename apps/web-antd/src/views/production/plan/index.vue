<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductionPlanApi } from '#/api/production/production-plan';

import { h, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { InputNumber, message, Modal } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  cancelProductionPlan,
  completeProductionPlan,
  deleteProductionPlan,
  getPlanFlowCards,
  getProductionPlan,
  getProductionPlanPage,
  startProductionPlan,
} from '#/api/production/production-plan';
import { $t } from '#/locales';
import { exportProductionFlowCardDocx } from '#/utils/docx/production-flow-card';

import { useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

defineOptions({ name: 'ProductionPlan' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

function handleRefresh() {
  gridApi.query();
}

function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

function handleEdit(row: ProductionPlanApi.ProductionPlan) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

async function handleDelete(id: number) {
  const hide = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
  });
  try {
    await deleteProductionPlan(id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    handleRefresh();
  } finally {
    hide();
  }
}

async function handleStart(row: ProductionPlanApi.ProductionPlan) {
  const hide = message.loading({ content: '启动中...', duration: 0 });
  try {
    await startProductionPlan(row.id!);
    message.success('计划已启动');
    handleRefresh();
  } finally {
    hide();
  }
}

const completeActualQty = ref<number>(0);

function handleComplete(row: ProductionPlanApi.ProductionPlan) {
  completeActualQty.value = row.plannedQuantity;
  Modal.confirm({
    title: `完成计划 ${row.planNo}`,
    content: () =>
      h('div', { class: 'flex items-center gap-2' }, [
        h('span', '实际数量：'),
        h(InputNumber as any, {
          value: completeActualQty.value,
          min: 0,
          'onUpdate:value': (v: number | null) => {
            completeActualQty.value = v ?? 0;
          },
        }),
      ]),
    onOk: async () => {
      await completeProductionPlan(row.id!, completeActualQty.value);
      message.success('计划已完成');
      handleRefresh();
    },
  });
}

async function handleExportFlowCard(row: ProductionPlanApi.ProductionPlan) {
  const hide = message.loading({ content: '正在生成流转卡...', duration: 0 });
  try {
    const [plan, flowCards] = await Promise.all([
      getProductionPlan(row.id!),
      getPlanFlowCards(row.id!),
    ]);
    await exportProductionFlowCardDocx(plan, flowCards);
  } finally {
    hide();
  }
}

async function handleCancel(row: ProductionPlanApi.ProductionPlan) {
  const hide = message.loading({ content: '取消中...', duration: 0 });
  try {
    await cancelProductionPlan(row.id!);
    message.success('计划已取消');
    handleRefresh();
  } finally {
    hide();
  }
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: useGridFormSchema() },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getProductionPlanPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ProductionPlanApi.ProductionPlan>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="生产计划列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['生产计划']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['production:plan:create'],
              onClick: handleCreate,
            },
          ]"
        />
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['production:plan:update'],
              ifShow: () => row.status === 0,
              onClick: handleEdit.bind(null, row),
            },
            {
              label: '启动',
              type: 'link',
              auth: ['production:plan:start'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: `确认启动计划 ${row.planNo} 吗？`,
                confirm: handleStart.bind(null, row),
              },
            },
            {
              label: '完成',
              type: 'link',
              auth: ['production:plan:complete'],
              ifShow: () => row.status === 1,
              onClick: handleComplete.bind(null, row),
            },
            {
              label: '取消',
              type: 'link',
              danger: true,
              auth: ['production:plan:cancel'],
              ifShow: () => row.status === 0 || row.status === 1,
              popConfirm: {
                title: `确认取消计划 ${row.planNo} 吗？`,
                confirm: handleCancel.bind(null, row),
              },
            },
            {
              label: '导出流程卡',
              type: 'link',
              auth: ['production:plan:query'],
              onClick: handleExportFlowCard.bind(null, row),
            },
            {
              label: $t('common.delete'),
              ifShow: () => row.status === 0 || row.status === 3,
              popConfirm: {
                title: $t('ui.actionMessage.deleteConfirm', [row.planNo]),
                confirm: handleDelete.bind(null, row.id!),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
