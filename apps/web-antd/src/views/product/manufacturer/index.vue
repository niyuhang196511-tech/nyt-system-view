<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ManufacturerApi } from '#/api/product/manufacturer';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  exportManufacturer,
  getManufacturerPage,
} from '#/api/product/manufacturer';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

defineOptions({ name: 'ProductManufacturer' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

function handleRefresh() {
  gridApi.query();
}

async function handleExport() {
  const data = await exportManufacturer(await gridApi.formApi.getValues());
  downloadFileFromBlobPart({ fileName: '供应商列表.xls', source: data });
}

function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

function handleEdit(row: ManufacturerApi.Manufacturer) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

function handleDetail(row: ManufacturerApi.Manufacturer) {
  formModalApi.setData({ type: 'detail', id: row.id }).open();
}

// async function handleDelete(id: number) {
//   const hideLoading = message.loading({
//     content: $t('ui.actionMessage.deleting'),
//     duration: 0,
//   });
//   try {
//     await deleteManufacturer(id);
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
  records: ManufacturerApi.Manufacturer[];
}) {
  checkedIds.value = records.map((item) => item.id!);
}

// async function handleBatchDelete() {
//   const hideLoading = message.loading({
//     content: $t('ui.actionMessage.deleting'),
//     duration: 0,
//   });
//   try {
//     await deleteManufacturerList(checkedIds.value);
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
          return await getManufacturerPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ManufacturerApi.Manufacturer>,
  gridEvents: {
    checkboxAll: handleRowCheckboxChange,
    checkboxChange: handleRowCheckboxChange,
  },
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="供应商管理">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['供应商']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['product:manufacturer:create'],
              onClick: handleCreate,
            },
            {
              label: $t('ui.actionTitle.export'),
              type: 'primary',
              icon: ACTION_ICON.DOWNLOAD,
              auth: ['product:manufacturer:export'],
              onClick: handleExport,
            },
            // {
            //   label: '批量删除',
            //   type: 'primary',
            //   danger: true,
            //   disabled: checkedIds.length === 0,
            //   icon: ACTION_ICON.DELETE,
            //   auth: ['product:manufacturer:delete'],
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
              auth: ['product:manufacturer:query'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['product:manufacturer:update'],
              onClick: handleEdit.bind(null, row),
            },
            // {
            //   label: $t('common.delete'),
            //   type: 'link',
            //   danger: true,
            //   icon: ACTION_ICON.DELETE,
            //   auth: ['product:manufacturer:delete'],
            //   popConfirm: {
            //     title: $t('ui.actionMessage.deleteConfirm', [row.supplierName]),
            //     confirm: handleDelete.bind(null, row.id!),
            //   },
            // },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
