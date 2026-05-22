<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SalesSalesReturnApi } from '#/api/sales/sales-return';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approveSalesReturn,
  cancelApproveSalesReturn,
  deleteSalesReturn,
  getSalesReturnPage,
  getSalesReturnPrintPreview,
} from '#/api/sales/sales-return';
import { $t } from '#/locales';

import { getStatusTag, useGridColumns, useGridFormSchema } from './data';
import DeliveryNotePreviewModal from '../sales-delivery/modules/delivery-note-preview-modal.vue';
import Form from './modules/form.vue';

/** 销售模块销售退货列表 */
defineOptions({ name: 'SalesSalesReturn' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
  fullscreen: true,
});

const previewOpen = ref(false);
const previewReturnId = ref<number>();

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 新增销售退货 */
function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

/** 编辑销售退货 */
function handleEdit(row: SalesSalesReturnApi.SalesReturn) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

/** 查看详情 */
function handleDetail(row: SalesSalesReturnApi.SalesReturn) {
  formModalApi
    .setData({
      type: 'detail',
      id: row.id,
      searchValues: currentSearchValues,
    })
    .open();
}

/** 删除销售退货 */
async function handleDelete(id: number) {
  const hide = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
  });
  try {
    await deleteSalesReturn(id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    handleRefresh();
  } finally {
    hide();
  }
}

/** 审核销售退货 */
async function handleApprove(row: SalesSalesReturnApi.SalesReturn) {
  const hide = message.loading({ content: '审核中...', duration: 0 });
  try {
    await approveSalesReturn(row.id!);
    message.success('审核成功');
    handleRefresh();
  } finally {
    hide();
  }
}

/** 取消审核销售退货 */
async function handleCancelApprove(row: SalesSalesReturnApi.SalesReturn) {
  const hide = message.loading({ content: '取消审核中...', duration: 0 });
  try {
    await cancelApproveSalesReturn(row.id!);
    message.success('取消审核成功');
    handleRefresh();
  } finally {
    hide();
  }
}

function handlePrintPreview(row: SalesSalesReturnApi.SalesReturn) {
  previewReturnId.value = row.id;
  previewOpen.value = true;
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
          return await getSalesReturnPage({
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
  } as VxeTableGridOptions<SalesSalesReturnApi.SalesReturn>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <DeliveryNotePreviewModal
      v-model:open="previewOpen"
      :delivery-id="previewReturnId"
      :load-preview-api="getSalesReturnPrintPreview"
      :mark-previewed="false"
      title="退货单预览"
    />
    <Grid table-title="销售退货列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['销售退货']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['sales:sales-return:create'],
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
              auth: ['sales:sales-return:query'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['sales:sales-return:update'],
              ifShow: () => row.status === 0,
              onClick: handleEdit.bind(null, row),
            },
            {
              label: '审核',
              type: 'link',
              icon: 'lucide:badge-check',
              auth: ['sales:sales-return:approve'],
              ifShow: () => row.status === 0,
              popConfirm: {
                title: `确认审核退货单 ${row.orderNo} 吗？`,
                confirm: handleApprove.bind(null, row),
              },
            },
          ]"
          :drop-down-actions="[
            {
              label: '打印预览',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['sales:sales-return:query'],
              ifShow: () => row.status === 1,
              onClick: handlePrintPreview.bind(null, row),
            },
            {
              label: '取消审核',
              type: 'link',
              auth: ['sales:sales-return:cancel-approve'],
              ifShow: () => row.status === 1,
              popConfirm: {
                title: `确认取消审核退货单 ${row.orderNo} 吗？`,
                confirm: handleCancelApprove.bind(null, row),
              },
            },
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              auth: ['sales:sales-return:delete'],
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
    </Grid>
  </Page>
</template>
