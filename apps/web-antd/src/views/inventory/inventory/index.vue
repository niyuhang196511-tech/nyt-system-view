<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { InventoryApi } from '#/api/inventory/inventory';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportInventory, getInventoryPage } from '#/api/inventory/inventory';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import OperationDrawer from './modules/operation-drawer.vue';

defineOptions({ name: 'InventoryInventory' });

const [OperationModal, operationModalApi] = useVbenModal({
  connectedComponent: OperationDrawer,
  destroyOnClose: true,
});

/** 查看操作记录 */
function handleViewOperations(row: InventoryApi.Inventory) {
  operationModalApi.setData(row).open();
}

/** 导出库存 */
async function handleExport() {
  const data = await exportInventory(await gridApi.formApi.getValues());
  downloadFileFromBlobPart({ fileName: '库存信息.xls', source: data });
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
          return await getInventoryPage({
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
  } as VxeTableGridOptions<InventoryApi.Inventory>,
});
</script>

<template>
  <Page auto-content-height>
    <OperationModal />
    <Grid table-title="库存列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.export'),
              type: 'primary',
              icon: ACTION_ICON.DOWNLOAD,
              auth: ['inventory:inventory:export'],
              onClick: handleExport,
            },
          ]"
        />
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '操作记录',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['inventory:inventory:query'],
              onClick: handleViewOperations.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
