<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SalesSalesOrderApi } from '#/api/sales/sales-order';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { message, Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approveSalesOrder,
  cancelApproveSalesOrder,
  deleteSalesOrder,
  downloadLatestSalesContractFile,
  downloadSalesContractFile,
  generateSalesContract,
  getSalesOrderPage,
} from '#/api/sales/sales-order';
import { $t } from '#/locales';

import {
  getInvoiceTypeTag,
  getPaymentMethodTag,
  getStatusTag,
  useGridColumns,
  useGridFormSchema,
} from './data';
import Form from './modules/form.vue';

/** 销售模块销售订单列表 */
defineOptions({ name: 'SalesSalesOrder' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
  draggable: true,
  fullscreen: true,
});

function handleRefresh() {
  gridApi.query();
}

function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

function handleEdit(row: SalesSalesOrderApi.SalesOrder) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

function handleDetail(row: SalesSalesOrderApi.SalesOrder) {
  formModalApi
    .setData({
      type: 'detail',
      id: row.id,
      searchValues: currentSearchValues,
    })
    .open();
}

async function handleDelete(id: number) {
  const hide = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
  });
  try {
    await deleteSalesOrder(id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    handleRefresh();
  } finally {
    hide();
  }
}

async function handleApprove(row: SalesSalesOrderApi.SalesOrder) {
  const hide = message.loading({ content: '审核并生成合同中...', duration: 0 });
  try {
    await approveSalesOrder(row.id!);
    message.success('审核成功，销售合同已生成');
    handleRefresh();
  } finally {
    hide();
  }
}

async function handleCancelApprove(row: SalesSalesOrderApi.SalesOrder) {
  const hide = message.loading({ content: '取消审核中...', duration: 0 });
  try {
    await cancelApproveSalesOrder(row.id!);
    message.success('取消审核成功');
    handleRefresh();
  } finally {
    hide();
  }
}

async function handleGenerateContract(row: SalesSalesOrderApi.SalesOrder) {
  const hide = message.loading({ content: '重新生成合同中...', duration: 0 });
  try {
    const result = await generateSalesContract(row.id!, 'PDF');
    message.success('合同重新生成成功');
    if (result.contractId) {
      const file = await downloadSalesContractFile(result.contractId);
      downloadFileFromBlobPart({
        fileName: result.fileName || `销售订单-${row.orderNumber || row.orderNo}.pdf`,
        source: file,
      });
    }
  } finally {
    hide();
  }
}

async function handleDownloadContract(row: SalesSalesOrderApi.SalesOrder) {
  const file = await downloadLatestSalesContractFile(row.id!);
  downloadFileFromBlobPart({
    fileName: `销售订单-${row.orderNumber || row.orderNo}.pdf`,
    source: file,
  });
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
          return await getSalesOrderPage({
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
  } as VxeTableGridOptions<SalesSalesOrderApi.SalesOrder>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="销售订单列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['销售订单']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['sales:sales-order:create'],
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
              auth: ['sales:sales-order:query'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['sales:sales-order:update'],
              ifShow: () => row.status === 0,
              onClick: handleEdit.bind(null, row),
            },
            {
              label: '审核',
              type: 'link',
              icon: 'lucide:badge-check',
              auth: ['sales:sales-order:approve'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: `确认审核订单 ${row.orderNo} 吗？`,
                confirm: handleApprove.bind(null, row),
              },
            },
            {
              label: '重新生成合同',
              type: 'link',
              icon: 'lucide:file-signature',
              auth: ['sales:sales-order:query'],
              ifShow: () => row.status === 1,
              popConfirm: {
                title: `确认重新生成订单 ${row.orderNo} 的销售合同吗？`,
                confirm: handleGenerateContract.bind(null, row),
              },
            },
          ]"
          :drop-down-actions="[
            {
              label: '下载合同',
              type: 'link',
              icon: ACTION_ICON.DOWNLOAD,
              auth: ['sales:sales-order:query'],
              ifShow: () => row.status === 1,
              onClick: handleDownloadContract.bind(null, row),
            },
            {
              label: '取消审核',
              type: 'link',
              danger: true,
              auth: ['sales:sales-order:approve'],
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
              auth: ['sales:sales-order:delete'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: $t('ui.actionMessage.deleteConfirm', [row.orderNo]),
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
