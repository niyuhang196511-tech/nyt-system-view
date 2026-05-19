<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SalesSalesDeliveryApi } from '#/api/sales/sales-delivery';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approveSalesDelivery,
  cancelApproveSalesDelivery,
  deleteSalesDelivery,
  getSalesDelivery,
  getSalesDeliveryPage,
} from '#/api/sales/sales-delivery';
import { $t } from '#/locales';
import { exportSalesDeliveryDocx } from '#/utils/docx/sales-delivery';

import {
  getInvoiceStatusTag,
  getPaymentStatusTag,
  getPreviewTag,
  getStatusTag,
  useGridColumns,
  useGridFormSchema,
} from './data';
import Form from './modules/form.vue';

/** 销售模块销货单列表 */
defineOptions({ name: 'SalesSalesDelivery' });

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

function handleEdit(row: SalesSalesDeliveryApi.SalesDelivery) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

function handleDetail(row: SalesSalesDeliveryApi.SalesDelivery) {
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
    await deleteSalesDelivery(id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    handleRefresh();
  } finally {
    hide();
  }
}

async function handleApprove(row: SalesSalesDeliveryApi.SalesDelivery) {
  const hide = message.loading({ content: '审核中...', duration: 0 });
  try {
    await approveSalesDelivery(row.id!);
    message.success('审核成功');
    handleRefresh();
  } finally {
    hide();
  }
}

// eslint-disable-next-line no-unused-vars
async function _handleExportDocx(row: SalesSalesDeliveryApi.SalesDelivery) {
  const hide = message.loading({ content: '正在生成文档...', duration: 0 });
  try {
    const detail = await getSalesDelivery(row.id!);
    await exportSalesDeliveryDocx(detail);
  } finally {
    hide();
  }
}

async function handleCancelApprove(row: SalesSalesDeliveryApi.SalesDelivery) {
  const hide = message.loading({ content: '取消审核中...', duration: 0 });
  try {
    await cancelApproveSalesDelivery(row.id!);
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
    autoResize: true,
    scrollX: { enabled: true },
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          currentSearchValues = { ...formValues };
          return await getSalesDeliveryPage({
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
  } as VxeTableGridOptions<SalesSalesDeliveryApi.SalesDelivery>,
});

let currentSearchValues: Record<string, any> = {};
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="销货单列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['销货单']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['sales:delivery:create', 'sales:sales-delivery:create'],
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
              auth: [
                'sales:delivery:query',
                'sales:sales-delivery:query',
                'sales:sales-delivery:list',
              ],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['sales:delivery:update', 'sales:sales-delivery:update'],
              ifShow: () => row.status === 0,
              onClick: handleEdit.bind(null, row),
            },
            {
              label: '审核',
              type: 'link',
              icon: 'lucide:badge-check',
              auth: ['sales:delivery:approve', 'sales:sales-delivery:approve'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: `确认审核单据 ${row.orderNo} 吗？`,
                confirm: handleApprove.bind(null, row),
              },
            },
            // {
            //   label: '导出Word',
            //   type: 'link',
            //   auth: [
            //     'sales:delivery:query',
            //     'sales:sales-delivery:query',
            //     'sales:sales-delivery:list',
            //   ],
            //   onClick: handleExportDocx.bind(null, row),
            // },
          ]"
          :drop-down-actions="[
            {
              label: '取消审核',
              type: 'link',
              auth: ['sales:delivery:approve', 'sales:sales-delivery:approve'],
              ifShow: () => row.status === 1,
              popConfirm: {
                title: `确认取消审核单据 ${row.orderNo} 吗？`,
                confirm: handleCancelApprove.bind(null, row),
              },
            },
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              auth: ['sales:delivery:delete', 'sales:sales-delivery:delete'],
              ifShow: () => row.status === 0,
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
      <template #paymentStatus="{ row }">
        <Tag :color="getPaymentStatusTag(row.paymentStatus).color">
          {{ getPaymentStatusTag(row.paymentStatus).label }}
        </Tag>
      </template>
      <template #invoiceStatus="{ row }">
        <Tag :color="getInvoiceStatusTag(row.invoiceStatus).color">
          {{ getInvoiceStatusTag(row.invoiceStatus).label }}
        </Tag>
      </template>
      <template #deliveryNotePreviewed="{ row }">
        <Tag :color="getPreviewTag(row.deliveryNotePreviewed).color">
          {{ getPreviewTag(row.deliveryNotePreviewed).label }}
        </Tag>
      </template>
    </Grid>
  </Page>
</template>
