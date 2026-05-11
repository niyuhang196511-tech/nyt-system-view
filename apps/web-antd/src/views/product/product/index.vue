<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductApi } from '#/api/product/product';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportProduct, getProductPage } from '#/api/product/product';
import { $t } from '#/locales';

import Model from './components/model/index.vue';
import { useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

defineOptions({ name: 'ProductProduct' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

function handleRefresh() {
  gridApi.query();
}

async function handleExport() {
  const data = await exportProduct(await gridApi.formApi.getValues());
  downloadFileFromBlobPart({ fileName: '产品列表.xls', source: data });
}

function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

function handleEdit(row: ProductApi.Product) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

function handleDetail(row: ProductApi.Product) {
  formModalApi.setData({ type: 'detail', id: row.id }).open();
}

// async function handleDelete(id: number) {
//   const hideLoading = message.loading({
//     content: $t('ui.actionMessage.deleting'),
//     duration: 0,
//   });
//   try {
//     await deleteProduct(id);
//     message.success($t('ui.actionMessage.deleteSuccess'));
//     handleRefresh();
//   } finally {
//     hideLoading();
//   }
// }

const selectProduct = ref<null | ProductApi.Product>(null);

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
  },
  gridOptions: {
    columns: useGridColumns(),
    height: '600px',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          selectProduct.value = null;
          return await getProductPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ProductApi.Product>,
  gridEvents: {
    cellClick: ({ row }: { row: ProductApi.Product }) => {
      selectProduct.value = row;
    },
  },
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <div>
      <Grid table-title="产品管理">
        <template #toolbar-tools>
          <TableAction
            :actions="[
              {
                label: $t('ui.actionTitle.create', ['产品']),
                type: 'primary',
                icon: ACTION_ICON.ADD,
                auth: ['product:product:create'],
                onClick: handleCreate,
              },
              {
                label: $t('ui.actionTitle.export'),
                type: 'primary',
                icon: ACTION_ICON.DOWNLOAD,
                auth: ['product:product:export'],
                onClick: handleExport,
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
                auth: ['product:product:query'],
                onClick: handleDetail.bind(null, row),
              },
              {
                label: $t('common.edit'),
                type: 'link',
                icon: ACTION_ICON.EDIT,
                auth: ['product:product:update'],
                onClick: handleEdit.bind(null, row),
              },
              // {
              //   label: $t('common.delete'),
              //   type: 'link',
              //   danger: true,
              //   icon: ACTION_ICON.DELETE,
              //   auth: ['product:product:delete'],
              //   popConfirm: {
              //     title: $t('ui.actionMessage.deleteConfirm', [
              //       row.productName,
              //     ]),
              //     confirm: handleDelete.bind(null, row.id!),
              //   },
              // },
            ]"
          />
        </template>
      </Grid>
      <div class="h-4"></div>

      <Model :product="selectProduct" />
    </div>
  </Page>
</template>
