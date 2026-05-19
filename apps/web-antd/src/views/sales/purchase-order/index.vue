<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SalesPurchaseOrderApi } from '#/api/sales/purchase-order';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approvePurchaseOrder,
  cancelApprovePurchaseOrder,
  deletePurchaseOrder,
  getPurchaseOrder,
  getPurchaseOrderPage,
} from '#/api/sales/purchase-order';
import { $t } from '#/locales';
import { exportPurchaseOrderDocx } from '#/utils/docx/purchase-order';

import {
  getInvoiceTypeTag,
  getPaymentMethodTag,
  getStatusTag,
  useGridColumns,
  useGridFormSchema,
} from './data';
import Form from './modules/form.vue';

/** 销售模块采购订单列表 */
defineOptions({ name: 'SalesPurchaseOrder' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
  draggable: true,
  fullscreen: true,
});

/** 刷新采购订单列表数据 */
function handleRefresh() {
  gridApi.query();
}

/** 打开新增采购订单弹窗 */
function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

/** 打开编辑采购订单弹窗 */
function handleEdit(row: SalesPurchaseOrderApi.PurchaseOrder) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

/** 打开采购订单详情弹窗 */
function handleDetail(row: SalesPurchaseOrderApi.PurchaseOrder) {
  formModalApi
    .setData({
      type: 'detail',
      id: row.id,
      searchValues: currentSearchValues,
    })
    .open();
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

/** 导出采购订单 Word */
async function handleExportDocx(row: SalesPurchaseOrderApi.PurchaseOrder) {
  const hide = message.loading({ content: '正在生成文档...', duration: 0 });
  try {
    const detail = await getPurchaseOrder(row.id!);
    await exportPurchaseOrderDocx(detail);
  } finally {
    hide();
  }
}

let currentSearchValues: Record<string, any> = {};

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
  },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    autoResize: true,
    scrollX: { enabled: true },
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          currentSearchValues = { ...formValues };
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
              icon: 'lucide:badge-check',
              auth: ['sales:purchase-order:approve'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: `确认审核订单 ${row.orderNumber} 吗？`,
                confirm: handleApprove.bind(null, row),
              },
            },
          ]"
          :drop-down-actions="[
            {
              label: '取消审核',
              type: 'link',
              auth: ['sales:purchase-order:approve'],
              ifShow: () => row.status === 1,
              popConfirm: {
                title: `确认取消审核订单 ${row.orderNumber} 吗？`,
                confirm: handleCancelApprove.bind(null, row),
              },
            },
            {
              label: '导出Word',
              type: 'link',
              auth: ['sales:purchase-order:query'],
              onClick: handleExportDocx.bind(null, row),
            },
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              auth: ['sales:purchase-order:delete'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: $t('ui.actionMessage.deleteConfirm', [row.orderNumber]),
                confirm: handleDelete.bind(null, row.id!),
              },
            },
          ]"
        />
      </template>
      <template #paymentMethod="{ row }">
        <Tag :color="getPaymentMethodTag(row.paymentMethod).color">
          {{ getPaymentMethodTag(row.paymentMethod).label }}
        </Tag>
      </template>
      <template #invoiceType="{ row }">
        <Tag :color="getInvoiceTypeTag(row.invoiceType).color">
          {{ getInvoiceTypeTag(row.invoiceType).label }}
        </Tag>
      </template>
      <template #status="{ row }">
        <Tag :color="getStatusTag(row.status).color">
          {{ getStatusTag(row.status).label }}
        </Tag>
      </template>
    </Grid>
  </Page>
</template>
