<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SalesPurchaseInboundApi } from '#/api/sales/purchase-inbound';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approvePurchaseInbound,
  cancelApprovePurchaseInbound,
  deletePurchaseInbound,
  getPurchaseInbound,
  getPurchaseInboundPage,
} from '#/api/sales/purchase-inbound';
import { $t } from '#/locales';
import { exportPurchaseInboundDocx } from '#/utils/docx/purchase-inbound';

import { getStatusTag, useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

/** 销售模块采购入库列表 */
defineOptions({ name: 'SalesPurchaseInbound' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
  fullscreen: true,
});

function handleRefresh() {
  gridApi.query();
}

function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

function handleEdit(row: SalesPurchaseInboundApi.PurchaseInbound) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

function handleDetail(row: SalesPurchaseInboundApi.PurchaseInbound) {
  formModalApi
    .setData({
      type: 'detail',
      id: row.id,
      searchValues: currentSearchValues,
    })
    .open();
}

function isReturnRow(row: SalesPurchaseInboundApi.PurchaseInbound) {
  return row.orderType === 2 || row.status === 2;
}

async function handleDelete(id: number) {
  const hide = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
  });
  try {
    await deletePurchaseInbound(id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    handleRefresh();
  } finally {
    hide();
  }
}

async function handleApprove(row: SalesPurchaseInboundApi.PurchaseInbound) {
  const hide = message.loading({ content: '审核中...', duration: 0 });
  try {
    await approvePurchaseInbound(row.id!);
    message.success('审核成功');
    handleRefresh();
  } finally {
    hide();
  }
}

async function handleExportDocx(row: SalesPurchaseInboundApi.PurchaseInbound) {
  const hide = message.loading({ content: '正在生成文档...', duration: 0 });
  try {
    const detail = await getPurchaseInbound(row.id!);
    await exportPurchaseInboundDocx(detail);
  } finally {
    hide();
  }
}

async function handleCancelApprove(
  row: SalesPurchaseInboundApi.PurchaseInbound,
) {
  const hide = message.loading({ content: '取消审核中...', duration: 0 });
  try {
    await cancelApprovePurchaseInbound(row.id!);
    message.success('取消审核成功');
    handleRefresh();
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
          return await getPurchaseInboundPage({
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
  } as VxeTableGridOptions<SalesPurchaseInboundApi.PurchaseInbound>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="采购入库列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['采购入库']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['sales:purchase-inbound:create'],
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
              auth: ['sales:purchase-inbound:query'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['sales:purchase-inbound:update'],
              ifShow: () => row.status === 0 && !isReturnRow(row),
              onClick: handleEdit.bind(null, row),
            },
            {
              label: '审核',
              type: 'link',
              icon: 'lucide:badge-check',
              auth: ['sales:purchase-inbound:approve'],
              ifShow: () => row.status === 0 && !isReturnRow(row),
              popConfirm: {
                title: `确认审核单据 ${row.orderNo} 吗？`,
                confirm: handleApprove.bind(null, row),
              },
            },
            // {
            //   label: '导出Word',
            //   type: 'link',
            //   auth: ['sales:purchase-inbound:query'],
            //   ifShow: () => !isReturnRow(row),
            //   onClick: handleExportDocx.bind(null, row),
            // },
          ]"
          :drop-down-actions="[
            {
              label: '取消审核',
              type: 'link',
              auth: ['sales:purchase-inbound:approve'],
              ifShow: () => row.status === 1 && !isReturnRow(row),
              popConfirm: {
                title: `确认取消审核单据 ${row.orderNo} 吗？`,
                confirm: handleCancelApprove.bind(null, row),
              },
            },
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              auth: ['sales:purchase-inbound:delete'],
              ifShow: () => row.status === 0 && !isReturnRow(row),
              popConfirm: {
                title: $t('ui.actionMessage.deleteConfirm', [row.orderNo]),
                confirm: handleDelete.bind(null, row.id!),
              },
            },
          ]"
        />
      </template>
      <template #status="{ row }">
        <Tag :color="getStatusTag(row.status).color">
          {{ getStatusTag(row.status).label }}
        </Tag>
      </template>
    </Grid>
  </Page>
</template>
