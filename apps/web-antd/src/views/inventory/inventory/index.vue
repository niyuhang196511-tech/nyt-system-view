<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { InventoryApi } from '#/api/inventory/inventory';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportInventory, getInventoryPage } from '#/api/inventory/inventory';
import { $t } from '#/locales';

import Batch from './components/batch/index.vue';
import { useGridColumns, useGridFormSchema } from './data';

defineOptions({ name: 'InventoryInventory' });

/** 导出库存 */
async function handleExport() {
  const data = await exportInventory(await gridApi.formApi.getValues());
  downloadFileFromBlobPart({ fileName: '库存信息.xls', source: data });
}

const selectInventory = ref<InventoryApi.Inventory | null>(null);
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
          selectInventory.value = null;
          return await getInventoryPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'modelId',
      isHover: true,
    },
    toolbarConfig: {
      refresh: true,
      search: true,
    },
  } as VxeTableGridOptions<InventoryApi.Inventory>,
  gridEvents: {
    cellClick: ({ row }: { row: InventoryApi.Inventory }) => {
      selectInventory.value = row;
    },
  },
});
</script>

<template>
  <Page auto-content-height>
    <div>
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
      </Grid>

      <div class="h-4"></div>
      <Batch :model-id="selectInventory?.modelId" />
    </div>
  </Page>
</template>
