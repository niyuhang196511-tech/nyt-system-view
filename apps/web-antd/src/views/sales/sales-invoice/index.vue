<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SalesSalesInvoiceApi } from '#/api/sales/sales-invoice';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approveSalesInvoice,
  cancelApproveSalesInvoice,
  deleteSalesInvoice,
  getSalesInvoicePage,
  voidSalesInvoice,
} from '#/api/sales/sales-invoice';
import { $t } from '#/locales';

import {
  getInvoiceRedStatusTag,
  getInvoiceStatusTag,
  getInvoiceTypeTag,
  useGridColumns,
  useGridFormSchema,
} from './data';
import Form from './modules/form.vue';

/** 销售模块销售发票列表 */
defineOptions({ name: 'SalesSalesInvoice' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
  fullscreen: true,
});

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 新增销售发票 */
function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

/** 编辑销售发票 */
function handleEdit(row: SalesSalesInvoiceApi.SalesInvoice) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

/** 查看详情 */
function handleDetail(row: SalesSalesInvoiceApi.SalesInvoice) {
  formModalApi
    .setData({
      type: 'detail',
      id: row.id,
      searchValues: gridApi.formApi.getValues(),
    })
    .open();
}

/** 删除销售发票 */
async function handleDelete(id: number) {
  const hide = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
  });
  try {
    await deleteSalesInvoice(id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    handleRefresh();
  } finally {
    hide();
  }
}

/** 审核销售发票 */
async function handleApprove(row: SalesSalesInvoiceApi.SalesInvoice) {
  const hide = message.loading({ content: '审核中...', duration: 0 });
  try {
    await approveSalesInvoice(row.id!);
    message.success('审核成功');
    handleRefresh();
  } finally {
    hide();
  }
}

/** 取消审核销售发票 */
async function handleCancelApprove(row: SalesSalesInvoiceApi.SalesInvoice) {
  const hide = message.loading({ content: '取消审核中...', duration: 0 });
  try {
    await cancelApproveSalesInvoice(row.id!);
    message.success('取消审核成功');
    handleRefresh();
  } finally {
    hide();
  }
}

/** 整张冲红 */
async function handleVoid(row: SalesSalesInvoiceApi.SalesInvoice) {
  const hide = message.loading({ content: '冲红中...', duration: 0 });
  try {
    await voidSalesInvoice(row.id!);
    message.success('冲红成功');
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
          return await getSalesInvoicePage({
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
  } as VxeTableGridOptions<SalesSalesInvoiceApi.SalesInvoice>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="销售发票列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['销售发票']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['sales:invoice:create'],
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
              auth: ['sales:invoice:query'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['sales:invoice:update'],
              ifShow: () => row.status === 0,
              onClick: handleEdit.bind(null, row),
            },
            {
              label: '审核',
              type: 'link',
              icon: 'lucide:badge-check',
              auth: ['sales:invoice:approve'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: `确认审核发票 ${row.orderNo} 吗？`,
                confirm: handleApprove.bind(null, row),
              },
            },
          ]"
          :drop-down-actions="[
            {
              label: '取消审核',
              type: 'link',
              auth: ['sales:invoice:approve'],
              ifShow: () => row.status === 1,
              popConfirm: {
                title: `确认取消审核发票 ${row.orderNo} 吗？`,
                confirm: handleCancelApprove.bind(null, row),
              },
            },
            {
              label: '冲红',
              type: 'link',
              danger: true,
              auth: ['sales:invoice:approve'],
              ifShow: () => row.status === 1 && row.redStatus !== 2,
              popConfirm: {
                title: `确认冲红发票 ${row.orderNo} 吗？`,
                confirm: handleVoid.bind(null, row),
              },
            },
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              icon: ACTION_ICON.DELETE,
              auth: ['sales:invoice:delete'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: $t('ui.actionMessage.deleteConfirm', [row.orderNo]),
                confirm: handleDelete.bind(null, row.id!),
              },
            },
          ]"
        />
      </template>
      <template #invoiceType="{ row }">
        <Tag :color="getInvoiceTypeTag(row.invoiceType).color">
          {{ getInvoiceTypeTag(row.invoiceType).label }}
        </Tag>
      </template>
      <template #status="{ row }">
        <Tag :color="getInvoiceStatusTag(row.status).color">
          {{ getInvoiceStatusTag(row.status).label }}
        </Tag>
      </template>
      <template #redStatus="{ row }">
        <Tag :color="getInvoiceRedStatusTag(row.redStatus).color">
          {{ getInvoiceRedStatusTag(row.redStatus).label }}
        </Tag>
      </template>
    </Grid>
  </Page>
</template>
