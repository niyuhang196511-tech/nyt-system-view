<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SalesPurchaseOrderApi } from '#/api/sales/purchase-order';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approvePurchaseOrder,
  cancelApprovePurchaseOrder,
  deletePurchaseOrder,
  getPurchaseOrderPage,
} from '#/api/sales/purchase-order';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

/** 销售模块采购订单列表 */
defineOptions({ name: 'SalesPurchaseOrder' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 新增采购订单 */
function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

/** 编辑采购订单 */
function handleEdit(row: SalesPurchaseOrderApi.PurchaseOrder) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

/** 查看详情 */
function handleDetail(row: SalesPurchaseOrderApi.PurchaseOrder) {
  formModalApi.setData({ type: 'detail', id: row.id }).open();
}

/** 删除采购订单 */
async function handleDelete(id: number) {
  const hide = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
  });
  try {
    await deletePurchaseOrder(id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    handleRefresh();
  } finally {
    hide();
  }
}

/** 审核采购订单 */
async function handleApprove(row: SalesPurchaseOrderApi.PurchaseOrder) {
  const hide = message.loading({ content: '审核中...', duration: 0 });
  try {
    await approvePurchaseOrder(row.id!);
    message.success('审核成功');
    handleRefresh();
  } finally {
    hide();
  }
}

/** 取消审核采购订单 */
async function handleCancelApprove(row: SalesPurchaseOrderApi.PurchaseOrder) {
  const hide = message.loading({ content: '取消审核中...', duration: 0 });
  try {
    await cancelApprovePurchaseOrder(row.id!);
    message.success('取消审核成功');
    handleRefresh();
  } finally {
    hide();
  }
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
  },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getPurchaseOrderPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'id',
      isHover: true,
    },
    toolbarConfig: {
      refresh: true,
      search: true,
    },
  } as VxeTableGridOptions<SalesPurchaseOrderApi.PurchaseOrder>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="采购订单列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['采购订单']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['sales:purchase-order:create'],
              onClick: handleCreate,
            },
          ]"
        />
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: $t('common.detail'),
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['sales:purchase-order:query'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['sales:purchase-order:update'],
              ifShow: () => row.status === 0,
              onClick: handleEdit.bind(null, row),
            },
            {
              label: '审核',
              type: 'link',
              auth: ['sales:purchase-order:approve'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: `确认审核订单 ${row.orderNo} 吗？`,
                confirm: handleApprove.bind(null, row),
              },
            },
            {
              label: '取消审核',
              type: 'link',
              auth: ['sales:purchase-order:approve'],
              ifShow: () => row.status === 1,
              popConfirm: {
                title: `确认取消审核订单 ${row.orderNo} 吗？`,
                confirm: handleCancelApprove.bind(null, row),
              },
            },
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              auth: ['sales:purchase-order:delete'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: $t('ui.actionMessage.deleteConfirm', [row.orderNo]),
                confirm: handleDelete.bind(null, row.id!),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
