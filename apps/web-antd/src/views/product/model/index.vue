<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductModelApi } from '#/api/product/model';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportProductModel, getProductModelPage } from '#/api/product/model';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

defineOptions({ name: 'ProductModel' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

function handleRefresh() {
  gridApi.query();
}

async function handleExport() {
  const data = await exportProductModel(await gridApi.formApi.getValues());
  downloadFileFromBlobPart({ fileName: '产品型号列表.xls', source: data });
}

function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

function handleEdit(row: ProductModelApi.ProductModel) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

function handleDetail(row: ProductModelApi.ProductModel) {
  formModalApi.setData({ type: 'detail', id: row.id }).open();
}

// async function handleDelete(id: number) {
//   const hideLoading = message.loading({
//     content: $t('ui.actionMessage.deleting'),
//     duration: 0,
//   });
//   try {
//     await deleteProductModel(id);
//     message.success($t('ui.actionMessage.deleteSuccess'));
//     handleRefresh();
//   } finally {
//     hideLoading();
//   }
// }

const checkedIds = ref<number[]>([]);
function handleRowCheckboxChange({
  records,
}: {
  records: ProductModelApi.ProductModel[];
}) {
  checkedIds.value = records.map((item) => item.id!);
}

// async function handleBatchDelete() {
//   const hideLoading = message.loading({
//     content: $t('ui.actionMessage.deleting'),
//     duration: 0,
//   });
//   try {
//     await deleteProductModelList(checkedIds.value);
//     message.success($t('ui.actionMessage.deleteSuccess'));
//     checkedIds.value = [];
//     handleRefresh();
//   } finally {
//     hideLoading();
//   }
// }

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: useGridFormSchema() },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getProductModelPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ProductModelApi.ProductModel>,
  gridEvents: {
    checkboxAll: handleRowCheckboxChange,
    checkboxChange: handleRowCheckboxChange,
  },
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="产品型号管理">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['产品型号']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['product:model:create'],
              onClick: handleCreate,
            },
            {
              label: $t('ui.actionTitle.export'),
              type: 'primary',
              icon: ACTION_ICON.DOWNLOAD,
              auth: ['product:model:export'],
              onClick: handleExport,
            },
            // {
            //   label: '批量删除',
            //   type: 'primary',
            //   danger: true,
            //   disabled: checkedIds.length === 0,
            //   icon: ACTION_ICON.DELETE,
            //   auth: ['product:model:delete'],
            //   popConfirm: {
            //     title: '是否删除所选中数据？',
            //     confirm: handleBatchDelete,
            //   },
            // },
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
              auth: ['product:model:query'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['product:model:update'],
              onClick: handleEdit.bind(null, row),
            },
            // {
            //   label: $t('common.delete'),
            //   type: 'link',
            //   danger: true,
            //   icon: ACTION_ICON.DELETE,
            //   auth: ['product:model:delete'],
            //   popConfirm: {
            //     title: $t('ui.actionMessage.deleteConfirm', [row.modelName]),
            //     confirm: handleDelete.bind(null, row.id!),
            //   },
            // },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
